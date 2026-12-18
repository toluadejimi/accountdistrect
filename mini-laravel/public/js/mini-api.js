/**
 * Same-origin API client — calls this app's /api/* which proxies to BACKEND_URL.
 * Mirrors the React app's fetch pattern (session stores token after login; proxy adds Bearer).
 */
async function miniApi(path, options = {}) {
 const p = path.startsWith("/") ? path : "/" + path;
 const url = "/api" + p;
 const headers = {
 Accept: "application/json",
 "Content-Type": "application/json",
 ...(options.headers || {}),
 };
 const res = await fetch(url, {
 credentials: "same-origin",
 ...options,
 headers,
 });
 const data = await res.json().catch(() => ({}));
 if (!res.ok) {
 const err = new Error(data.message || data.error || res.statusText || "Request failed");
 err.status = res.status;
 err.errors = data.errors;
 throw err;
 }
 return data;
}

/**
 * Defense in depth: API data is rendered with innerHTML throughout the Blade UI.
 * Strip executable markup and event handlers from every assignment instead of
 * relying on each call site to remember to escape.
 */
(function () {
 const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
 if (!descriptor || typeof descriptor.set !== "function") return;

 const BLOCKED = new Set(["SCRIPT", "IFRAME", "OBJECT", "EMBED", "LINK", "META", "BASE", "FORM", "SVG", "MATH", "TEMPLATE"]);
 const URL_ATTRS = new Set(["href", "src", "action", "formaction", "xlink:href", "poster"]);

 function sanitizeHtml(html) {
 const tpl = document.createElement("template");
 descriptor.set.call(tpl, html);
 tpl.content.querySelectorAll("*").forEach(function (el) {
 if (BLOCKED.has(el.tagName)) {
 el.remove();
 return;
 }
 Array.from(el.attributes).forEach(function (attr) {
 const name = attr.name.toLowerCase();
 const value = attr.value.trim().toLowerCase();
 if (
 name.startsWith("on") ||
 name === "srcdoc" ||
 (URL_ATTRS.has(name) && (value.startsWith("javascript:") || value.startsWith("data:text/html")))
 ) {
 el.removeAttribute(attr.name);
 }
 });
 });
 return descriptor.get.call(tpl);
 }

 Object.defineProperty(Element.prototype, "innerHTML", {
 configurable: true,
 enumerable: descriptor.enumerable,
 get: function () { return descriptor.get.call(this); },
 set: function (value) {
 descriptor.set.call(this, typeof value === "string" ? sanitizeHtml(value) : value);
 },
 });

 window.sanitizeHtml = sanitizeHtml;
})();
