"use client";
import React, { useState } from "react";
import ButtonHome from "./ButtonHome";
import { usePreferences } from "@/lib/preferences";
import { STORY_PATHS } from "@/lib/site";

export type Point = { x: number; y: number };

type Props = {
  // Called with the viewport point the theme switch should start from.
  onToggleTheme?: (origin: Point) => void;
  // The visitor is about to switch theme (hover/focus/touch).
  onThemeIntent?: () => void;
};

// Where the click happened, or the button's centre for keyboard activation.
function originOf(event: React.MouseEvent<HTMLElement>): Point {
  if (event.detail > 0 && (event.clientX || event.clientY)) {
    return { x: event.clientX, y: event.clientY };
  }
  const rect = event.currentTarget.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

const AllButtons = ({ onToggleTheme, onThemeIntent }: Props) => {
  const { colorMode, language, toggleColorMode, toggleLanguage } =
    usePreferences();
  // The hint on the theme button goes away once it has been tried (it comes
  // back on the next visit).
  const [triedTheme, setTriedTheme] = useState(false);
  const isArabic = language === "ar";

  return (
    <nav
      aria-label="Main"
      className="absolute top-[50%] sm:w-[340px] w-[70%] h-fit flex flex-col justify-center items-center space-y-3"
    >
      {language === "en" ? (
        <ButtonHome title="Start the journey" href={STORY_PATHS.en} languageKey="en" />
      ) : (
        <ButtonHome title="ابدأ الرحلة" href={STORY_PATHS.ar} languageKey="ar" />
      )}
      <div className="relative w-full">
        <ButtonHome
          title={colorMode === "dark" ? "Light mode" : "Dark mode"}
          onClick={(event) => {
            setTriedTheme(true);
            if (onToggleTheme) onToggleTheme(originOf(event));
            else toggleColorMode();
          }}
          onIntent={onThemeIntent}
        />
        <span
          aria-hidden="true"
          className={`theme-hint ${isArabic ? "theme-hint-rtl arabic" : "font-garamond"} ${
            triedTheme ? "theme-hint-gone" : ""
          }`}
        >
          <span className="theme-hint-spark">✦</span>
          {isArabic ? "اضغط لتأثير رائع" : "Click for a cool effect"}
        </span>
      </div>
      {language === "en" ? (
        <ButtonHome title="عربي" onClick={toggleLanguage} languageKey="ar" />
      ) : (
        <ButtonHome title="English" onClick={toggleLanguage} languageKey="en" />
      )}
    </nav>
  );
};

export default AllButtons;
