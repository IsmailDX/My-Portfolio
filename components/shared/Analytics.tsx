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

// Google Analytics, loaded once the page has finished loading and the
// browser is idle, so its ~180 KB script never competes with the first
// screen. Calls made before then are queued in dataLayer and sent when it
// arrives. Page views on client-side navigation come from GA4's enhanced
// measurement (browser history changes).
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

    let cancelled = false;
    const load = () => {
      if (cancelled) return;
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
    };
    const schedule = () =>
      "requestIdleCallback" in window
        ? window.requestIdleCallback(load, { timeout: 4000 })
        : setTimeout(load, 2000);

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", schedule);
    };
  }, [gaId]);

  return null;
};

export default Analytics;
