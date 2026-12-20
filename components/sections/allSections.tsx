"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { IoIosArrowBack } from "react-icons/io";
import type { StoryPageData } from "@/types/sanity";
import { usePreferences, type Language } from "@/lib/preferences";
import {
  useFontsLoaded,
  useLoadGate,
  usePreloadImage,
} from "@/lib/useLoadGate";
import { playSound, sounds } from "@/lib/sound";
import LoadingScreen from "@/components/shared/LoadingScreen";
import SmoothScroll from "@/components/shared/SmoothScroll";
import DeferredBackgrounds from "@/components/shared/DeferredBackgrounds";
import Index from "./index";
import SectionOne from "./sectionOne";
import SectionTwo from "./sectionTwo";
import SectionThree from "./sectionThree";
import SectionFour from "./sectionFour";
import SectionFive from "./sectionFive";
import SectionSix from "./sectionSix";
import SectionSeven from "./sectionSeven";
import EmailScreen from "./emailScreen";
import { loadKeys } from "./loadKeys";

// Dark-mode background behind the intro (tailwind `bg-parallax`).
const INTRO_BACKGROUND_DARK = "/images/darkBack.webp";

type Props = {
  data: StoryPageData;
  language: Language;
};

const EMAIL_SCREEN_MS = 5000;

// Fonts on the first screen (body text, the gold subtitle and buttons). The
// skills section's Garamond is left out: it loads when that section is near.
const FIRST_SCREEN_FONTS = ["--font-metropolis", "--font-mantinia"];
const FIRST_SCREEN_FONTS_AR = [...FIRST_SCREEN_FONTS, "--font-elmessiri"];

const AllSections = ({ data, language }: Props) => {
  const { colorMode, hydrated, setLanguage } = usePreferences();

  // The root layout is shared, so mark the document's language here for
  // screen readers and browser translation (the server HTML also carries
  // lang on this page's wrapper).
  useEffect(() => {
    document.documentElement.lang = language;
    return () => {
      document.documentElement.lang = "en";
    };
  }, [language]);

  // The loading screen stays up until everything visible on the first screen
  // has actually loaded: its fonts, the hero image and still frame, the title
  // artwork and the intro background. Only assets that exist are waited for.
  // The hero video is not: the still frame is its first frame and stays in
  // place until the video is actually playing, so the swap is invisible.
  const required = useMemo(() => {
    const hero = data.media.find((item) => item.colorMode === colorMode);
    const titleArt = data.media.find((item) => item.language === language);
    return [
      loadKeys.fonts,
      hero && loadKeys.heroStill(colorMode),
      hero?.image && loadKeys.heroImage(colorMode),
      titleArt?.image && loadKeys.titleArt(language),
      colorMode === "dark" && loadKeys.background(colorMode),
    ].filter((key): key is string => Boolean(key));
  }, [data.media, colorMode, language]);

  // Wait for the saved theme before deciding, so a light-mode visitor's page
  // isn't revealed on the strength of the (unused) dark assets.
  const { ready, markLoaded } = useLoadGate(required, { enabled: hydrated });

  useFontsLoaded(
    useCallback(() => markLoaded(loadKeys.fonts), [markLoaded]),
    language === "ar" ? FIRST_SCREEN_FONTS_AR : FIRST_SCREEN_FONTS
  );
  usePreloadImage(
    colorMode === "dark" ? INTRO_BACKGROUND_DARK : undefined,
    useCallback(() => markLoaded(loadKeys.background("dark")), [markLoaded])
  );
  const handleTitleArtLoad = useCallback(
    () => markLoaded(loadKeys.titleArt(language)),
    [markLoaded, language]
  );
  const [showEmail, setShowEmail] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const emailTimeout = useRef<ReturnType<typeof setTimeout>>();

  // The URL decides the language; remember it for the home page buttons.
  useEffect(() => setLanguage(language), [language, setLanguage]);

  useEffect(() => () => clearTimeout(emailTimeout.current), []);

  const handleEmailSent = useCallback(() => {
    playSound(sounds.emailSent);
    setShowEmail(true);
    clearTimeout(emailTimeout.current);
    emailTimeout.current = setTimeout(
      () => setShowEmail(false),
      EMAIL_SCREEN_MS
    );
  }, []);

  return (
    <section className="er-cursor">
      <EmailScreen show={showEmail} />
      <div
        className={`relative ${
          ready ? "" : "overflow-hidden"
        } w-full h-[100svh]`}
      >
        <Link
          href="/"
          className={`er-button group absolute top-5 left-5 z-20 !py-2 !pl-2 !pr-4 ${
            language === "ar" ? "arabic" : ""
          }`}
        >
          <IoIosArrowBack
            aria-hidden="true"
            className="w-5 h-5 transition-transform duration-200 group-hover:-translate-x-0.5"
          />
          <span className="select-none">
            {language === "en" ? "Go Back" : "ارجع"}
          </span>
        </Link>

        <LoadingScreen done={ready} />
        <SmoothScroll enabled={ready} watch={mainRef} />

        <Index items={data.media} colorMode={colorMode} onAssetLoad={markLoaded} />

        <main ref={mainRef} className="w-full h-fit absolute top-[75%] left-0 bg-[#0c141c]">
          <SectionOne
            items={data.media}
            content={data.content}
            colorImages={data.colorImages}
            language={language}
            colorMode={colorMode}
            introReady={ready}
            onTitleArtLoad={handleTitleArtLoad}
          />
          <SectionTwo
            colorImages={data.colorImages}
            language={language}
            colorMode={colorMode}
            education={data.education}
          />
          <SectionThree
            colorImages={data.colorImages}
            language={language}
            colorMode={colorMode}
            content={data.content}
            experience={data.experience}
            projects={data.projects}
          />
          <SectionFour
            language={language}
            colorMode={colorMode}
            experience={data.experience}
          />
          <SectionFive
            language={language}
            colorMode={colorMode}
            certificates={data.certificates}
          />
          <SectionSix
            language={language}
            colorMode={colorMode}
            projects={data.projects}
          />
          <SectionSeven
            language={language}
            colorMode={colorMode}
            onEmailSent={handleEmailSent}
            settings={data.contact}
          />
        </main>
        <DeferredBackgrounds />
      </div>
    </section>
  );
};

export default AllSections;
