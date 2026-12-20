"use client";
import { useEffect } from "react";

// Section backgrounds are CSS images, which browsers fetch as soon as the
// page renders, even far below the fold. Elements marked `data-defer-bg`
// show theirs (and their `.defer-bg` children's) only once they come within
// about a screen and a half of the viewport; globals.css hides them until
// then. This keeps the first screen's images from competing for bandwidth.
const DeferredBackgrounds = () => {
  useEffect(() => {
    const elements = document.querySelectorAll<HTMLElement>("[data-defer-bg]:not([data-near])");
    const reveal = (element: Element) => ((element as HTMLElement).dataset.near = "true");

    if (typeof IntersectionObserver === "undefined") {
      elements.forEach(reveal);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          observer.unobserve(entry.target);
        }),
      { rootMargin: "150% 0px" }
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return null;
};

export default DeferredBackgrounds;
