"use client";
import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Sends a Google Analytics event (queued until the script has loaded). */
export function trackEvent(name: string, params?: Record<string, unknown>) {
  window.gtag?.("event", name, params);
}

// Google Analytics (~180 KB of script) loads on the visitor's first
// interaction (mouse move, scroll, tap, key), or 5 s after the page has
// finished loading if there is none, so it never competes with the first
// screen. Calls made before then are queued in dataLayer and sent when it
// arrives. Page views on client-side navigation come from GA4's enhanced
// measurement (browser history changes).
const INTERACTIONS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"];
const FALLBACK_AFTER_LOAD_MS = 5000;

const Analytics = ({ gaId }: { gaId: string }) => {
  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // gtag.js expects the `arguments` object itself, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", gaId);

    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const cleanup = () => {
      INTERACTIONS.forEach((type) => window.removeEventListener(type, load));
      window.removeEventListener("load", startFallback);
      clearTimeout(timer);
    };
    function load() {
      if (done) return;
      done = true;
      cleanup();
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
    }
    function startFallback() {
      timer = setTimeout(load, FALLBACK_AFTER_LOAD_MS);
    }

    INTERACTIONS.forEach((type) =>
      window.addEventListener(type, load, { once: true, passive: true })
    );
    if (document.readyState === "complete") startFallback();
    else window.addEventListener("load", startFallback, { once: true });
    return () => {
      done = true;
      cleanup();
    };
  }, [gaId]);

  return null;
};

export default Analytics;
