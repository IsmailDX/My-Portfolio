"use client";
import { useCallback, useEffect, useMemo, useState } from "react";

// Drives a loading screen from real loading events instead of a timer.
//
// `required` lists the assets that must finish before the page is shown
// (e.g. "hero-image:dark", "fonts"). Components call `markLoaded(key)` when an
// asset loads or fails (a failed asset should not block the page). Keys that
// include the variant (theme, language) mean a theme switch during loading
// waits for the new assets rather than counting the old ones.
//
// `failsafeMs` is only a safety net for assets that never report back (e.g. a
// browser that refuses to load video in low-power mode); it is not a timer
// the loader normally waits for.
export function useLoadGate(
  required: string[],
  { enabled = true, failsafeMs = 12000 }: { enabled?: boolean; failsafeMs?: number } = {}
) {
  const [loaded, setLoaded] = useState<ReadonlySet<string>>(() => new Set());
  const [timedOut, setTimedOut] = useState(false);
  const [latched, setLatched] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setTimedOut(true), failsafeMs);
    return () => clearTimeout(timeout);
  }, [failsafeMs]);

  const markLoaded = useCallback((key: string) => {
    setLoaded((current) => {
      if (current.has(key)) return current;
      const next = new Set(current);
      next.add(key);
      return next;
    });
  }, []);

  const requiredKey = required.join("|");
  const allLoaded = useMemo(
    () => required.every((key) => loaded.has(key)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [requiredKey, loaded]
  );

  const ready = latched || (enabled && allLoaded) || timedOut;

  // Once shown, the page stays shown even if new assets are requested later.
  useEffect(() => {
    if (ready && !latched) setLatched(true);
  }, [ready, latched]);

  return { ready, markLoaded };
}

// Resolves once the page's web fonts are ready, so text doesn't swap fonts
// right after the loader disappears. Pass `fontVariables` (the CSS variables
// next/font sets on <html>, e.g. "--font-metropolis") to wait only for the
// first screen's fonts; without them it waits for every font the page uses,
// including ones far down the page.
export function useFontsLoaded(onLoaded: () => void, fontVariables?: string[]) {
  const variablesKey = fontVariables?.join("|");
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) {
      onLoaded();
      return;
    }
    let cancelled = false;
    const done = () => !cancelled && onLoaded();
    if (variablesKey === undefined) {
      document.fonts.ready.then(done, done);
    } else {
      const style = getComputedStyle(document.documentElement);
      const loads = variablesKey
        .split("|")
        .map((variable) => style.getPropertyValue(variable).trim())
        .filter(Boolean)
        .map((family) => document.fonts.load(`500 1em ${family}`));
      Promise.allSettled(loads).then(done);
    }
    return () => {
      cancelled = true;
    };
  }, [onLoaded, variablesKey]);
}

// Loads a CSS background image so the loader can wait for it. Uses the same
// URL as the stylesheet, so the browser fetches it only once.
export function usePreloadImage(src: string | undefined, onLoaded: () => void) {
  useEffect(() => {
    if (!src) return;
    const image = new Image();
    image.onload = image.onerror = () => onLoaded();
    image.src = src;
    return () => {
      image.onload = image.onerror = null;
    };
  }, [src, onLoaded]);
}
