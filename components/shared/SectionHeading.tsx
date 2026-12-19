"use client";
import React, { useRef } from "react";
import { useInView } from "@/lib/useInView";
import type { ColorMode, Language } from "@/lib/preferences";

type Props = {
  children: React.ReactNode;
  language: Language;
  colorMode: ColorMode;
  as?: "h2" | "h3";
  className?: string;
  // For a visual duplicate of a heading that is already in the page.
  decorative?: boolean;
};

// Gilded section title with an ornamental rule that draws out when the
// heading first scrolls into view. Mirrors for Arabic.
const SectionHeading = ({
  children,
  language,
  colorMode,
  as: Tag = "h2",
  className = "",
  decorative = false,
}: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, rootMargin: "0px 0px -10% 0px" });
  const isArabic = language === "ar";
  const light = colorMode === "light" ? "er-light" : "";

  return (
    <div
      ref={ref}
      data-revealed={inView}
      aria-hidden={decorative || undefined}
      className={`er-heading-wrap ${isArabic ? "er-rtl" : ""} ${className}`}
    >
      <Tag className={`er-heading ${light} ${isArabic ? "arabic" : ""}`}>
        {children}
      </Tag>
      <span aria-hidden="true" className={`er-rule ${light}`} />
    </div>
  );
};

export default SectionHeading;
