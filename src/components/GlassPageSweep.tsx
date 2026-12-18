import { useCallback, useEffect } from "react";
import { flushSync } from "react-dom";
import { useNavigate, type NavigateOptions } from "react-router-dom";
import { SWEEP, sweepFrom, sweepPage } from "@/components/liquid-glass/glass-sweep";
import { VITE_PUBLIC_PATH } from "@/lib/env";

/** Wave colours, back to front: deep, vivid, light, pale. The logo orange. */
const WAVE = ["#3A1400", "#F84800", "#FF9A4A", "#FFE4D0"] as const;

SWEEP.colors = WAVE;

function routerPath(url: URL): string {
  const base = (VITE_PUBLIC_PATH || "").replace(/\/$/, "");
  let path = url.pathname;
  if (base && (path === base || path.startsWith(`${base}/`))) path = path.slice(base.length) || "/";
  return `${path}${url.search}${url.hash}`;
}

/** Turn the current page behind the glass wave, then run `change` (a route update). */
export function turnPage(change: () => void, origin?: Element | null) {
  const go = () => {
    flushSync(change);
  };
  const spec =
    origin && origin.isConnected
      ? sweepFrom(origin, "top")
      : { at: { x: window.innerWidth / 2, y: 0 }, from: "top" as const };
  const played = sweepPage({ ...spec, colors: WAVE, work: Promise.resolve(), change: go });
  if (!played) change();
}

export function usePageTurn() {
  const navigate = useNavigate();
  return useCallback(
    (to: string, options?: NavigateOptions, origin?: Element | null) => {
      turnPage(() => navigate(to, options), origin);
    },
    [navigate],
  );
}

/** In-app links turn the page behind the wave instead of cutting straight to the next route. */
export function GlassPageSweep() {
  const navigate = useNavigate();

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      event.preventDefault();
      event.stopPropagation();
      turnPage(() => navigate(routerPath(url)), anchor);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate]);

  return null;
}
