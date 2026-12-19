"use client";
import { RefObject, useEffect, useState } from "react";

// Lightweight IntersectionObserver hook (replaces framer-motion's useInView).
export function useInView<T extends Element>(
  ref: RefObject<T>,
  { once = false, rootMargin = "0px" }: { once?: boolean; rootMargin?: string } = {}
) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once, rootMargin]);

  return inView;
}
