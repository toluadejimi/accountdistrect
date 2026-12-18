<?php

namespace App\Http\Controllers;

use GuzzleHttp\Client;
use Illuminate\Http\Request;

/**
 * Forwards /api/* to the main Laravel backend (BACKEND_URL).
 * Mirrors same-origin /api calls like the React SPA: session stores token after login;
 * proxy injects Authorization: Bearer from session when the browser does not send it.
 */
class ApiProxyController extends Controller
{
    public function forward(Request $request, ?string $path = null)
    {
        $path = trim((string) $path, '/');
        $base = rtrim((string) config('app.backend_url'), '/');

        if ($base === '') {
            abort(503, 'Set BACKEND_URL in .env to your main Laravel app (e.g. https://host.hotelbiza.online/backend/public).');
        }

        // Keep the proxy inside /api/* on the configured backend: no traversal or encoded separators.
        if ($path !== '' && (! preg_match('#^[A-Za-z0-9_./-]+$#', $path) || preg_match('#(?:\.\.|//|\\\\)#', $path))) {
            abort(400, 'Invalid API path.');
        }
        if (! in_array($request->method(), ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            abort(405, 'Method not allowed.');
        }
        $parts = parse_url($base);
        if (! is_array($parts) || ! in_array(strtolower((string) ($parts['scheme'] ?? '')), ['http', 'https'], true) || empty($parts['host'])) {
            abort(503, 'BACKEND_URL must be an absolute http(s) URL.');
        }

        // Block cross-site state-changing requests; SameSite cookies are a second line of defense.
        if (! in_array($request->method(), ['GET', 'HEAD'], true)) {
            $candidate = $request->header('Origin') ?: $request->header('Referer');
            if ($candidate) {
                $from = parse_url($candidate);
                if (! is_array($from) || strtolower((string) ($from['host'] ?? '')) !== strtolower($request->getHost())) {
                    abort(403, 'Cross-site API requests are not allowed.');
                }
            }
        }

        $url = $base.'/api/'.$path;
        if ($request->getQueryString()) {
            $url .= '?'.$request->getQueryString();
        }

        $headers = [];
        foreach (['Accept', 'Content-Type', 'X-Requested-With', 'X-XSRF-TOKEN'] as $h) {
            $v = $request->header($h);
            if ($v !== null && $v !== '') {
                $headers[$h] = $v;
            }
        }

        $auth = $request->header('Authorization');
        if (! $auth && session()->has('api_token')) {
            $headers['Authorization'] = 'Bearer '.session('api_token');
        }

        $client = new Client([
            'http_errors' => false,
            'timeout' => 30,
            'connect_timeout' => 10,
            'allow_redirects' => false,
        ]);

        $options = ['headers' => $headers];
        if (in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            $options['body'] = $request->getContent();
        }

        try {
            $guzzleResponse = $client->request($request->method(), $url, $options);
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['message' => 'Upstream API unavailable.'], 502);
        }

        $body = (string) $guzzleResponse->getBody();
        $status = $guzzleResponse->getStatusCode();

        if ($request->isMethod('POST') && in_array($path, ['auth/login', 'auth/register'], true) && $status >= 200 && $status < 300) {
            $json = json_decode($body, true);
            if (is_array($json) && ! empty($json['token'])) {
                session([
                    'api_token' => $json['token'],
                    'api_user' => $json['user'] ?? null,
                ]);
            }
        }

        // Admin "login as user" flow also returns { token, user }.
        if ($request->isMethod('POST') && preg_match('#^admin/users/[^/]+/impersonate$#', $path) === 1 && $status >= 200 && $status < 300) {
            $json = json_decode($body, true);
            if (is_array($json) && ! empty($json['token'])) {
                session([
                    'api_token' => $json['token'],
                    'api_user' => $json['user'] ?? null,
                ]);
            }
        }

        if ($request->isMethod('POST') && $path === 'auth/logout' && $status >= 200 && $status < 300) {
            session()->forget(['api_token', 'api_user']);
        }

        if ($status === 401 || ($status === 403 && str_starts_with($path, 'admin/'))) {
            session()->forget(['api_token', 'api_user']);
        }

        $contentType = $guzzleResponse->getHeaderLine('Content-Type') ?: 'application/json';

        return response($body, $status)->header('Content-Type', $contentType);
    }
}
