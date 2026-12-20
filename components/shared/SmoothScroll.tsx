"use client";
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

type Props = {
  /** Smooth scrolling only runs once the page may scroll (after loading). */
  enabled: boolean;
  /** The element whose size changes as content loads or sections reflow. */
  watch?: React.RefObject<HTMLElement>;
};

// Lenis smooth (inertia) scrolling for the story page. It drives the native
// window scroll, so fixed backgrounds, sticky elements and anchor jumps keep
// working; touch devices keep their native scrolling.
//
// Lenis caches the page height and only re-measures when <html> resizes. The
// story content is absolutely positioned, so <html> never changes size:
// re-measure whenever the watched element does instead.
const SmoothScroll = ({ enabled, watch }: Props) => {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true });
    lenisRef.current = lenis;

    const target = watch?.current;
    const observer = target ? new ResizeObserver(() => lenis.resize()) : undefined;
    if (target) observer?.observe(target);

    return () => {
      observer?.disconnect();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled, watch]);

  return null;
};

export default SmoothScroll;
