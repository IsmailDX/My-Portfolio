import React from "react";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import type { ColorMode, Language } from "@/lib/preferences";

type Props = {
  language: Language;
  colorMode: ColorMode;
  // Hides the hint once the visitor has scrolled the cards.
  explored: boolean;
  // Swiper wires its navigation and scrollbar to these class names.
  prevClass: string;
  nextClass: string;
  scrollbarClass: string;
};

const text = {
  en: {
    prev: "Previous experience",
    next: "Next experience",
    pointer: "Scroll sideways or drag to see more",
    touch: "Swipe to see more",
  },
  ar: {
    prev: "الخبرة السابقة",
    next: "الخبرة التالية",
    pointer: "مرّر أفقيًا أو اسحب لرؤية المزيد",
    touch: "اسحب لرؤية المزيد",
  },
} as const;

// Gilded rail under the experience cards: diamond arrow buttons either side
// of a hairline track whose bright segment shows where you are, and a hint
// that fades away after the first scroll.
const ScrollIndicator = ({
  language,
  colorMode,
  explored,
  prevClass,
  nextClass,
  scrollbarClass,
}: Props) => {
  const t = text[language];
  const isArabic = language === "ar";
  const light = colorMode === "light" ? "exp-rail-light" : "";
  // In Arabic the cards run right to left, so "previous" sits on the right.
  const PrevIcon = isArabic ? IoIosArrowForward : IoIosArrowBack;
  const NextIcon = isArabic ? IoIosArrowBack : IoIosArrowForward;

  return (
    <div className={`exp-rail ${light} flex flex-col items-center gap-3 pt-2`}>
      <div dir={isArabic ? "rtl" : "ltr"} className="flex w-full items-center gap-5 md:gap-7">
        <button type="button" aria-label={t.prev} className={`exp-rail-btn ${prevClass}`}>
          <PrevIcon aria-hidden="true" />
        </button>
        <div className={`exp-rail-track ${scrollbarClass}`} />
        <button type="button" aria-label={t.next} className={`exp-rail-btn ${nextClass}`}>
          <NextIcon aria-hidden="true" />
        </button>
      </div>
      <p
        aria-hidden="true"
        className={`exp-rail-hint ${explored ? "opacity-0" : "opacity-100"} ${
          isArabic ? "arabic" : "font-garamond"
        }`}
      >
        <span className="exp-rail-chevron">‹</span>
        <span className="hidden [@media(hover:hover)]:inline">{t.pointer}</span>
        <span className="[@media(hover:hover)]:hidden">{t.touch}</span>
        <span className="exp-rail-chevron">›</span>
      </p>
    </div>
  );
};

export default ScrollIndicator;
