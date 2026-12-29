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
  // artwork, the intro background and the hero video, which counts only once
  // it is actually playing, so the page never opens on the still frame and
  // then swaps to the video. Only assets that exist are waited for. If the
  // browser won't autoplay (e.g. low-power mode) the hero reports that rather
  // than blocking, and useLoadGate's failsafe covers anything that never
  // reports back.
  const required = useMemo(() => {
    const hero = data.hero?.[colorMode];
    const titleArt = data.hero?.titleArt;
    return [
      loadKeys.fonts,
      hero && loadKeys.heroStill(colorMode),
      hero?.image && loadKeys.heroImage(colorMode),
      hero?.video && loadKeys.heroVideo(colorMode),
      titleArt?.image && loadKeys.titleArt(language),
      colorMode === "dark" && loadKeys.background(colorMode),
    ].filter((key): key is string => Boolean(key));
  }, [data.hero, colorMode, language]);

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

        <Index scene={data.hero?.[colorMode]} colorMode={colorMode} onAssetLoad={markLoaded} />

        <main ref={mainRef} className="w-full h-fit absolute top-[75%] left-0 bg-[#0c141c]">
          <SectionOne
            titleArt={data.hero?.titleArt}
            intro={data.intro}
            education={data.education}
            language={language}
            colorMode={colorMode}
            introReady={ready}
            onTitleArtLoad={handleTitleArtLoad}
          />
          {/* Work first: experience, then the projects behind it, then the
              skills and certificates that back it up. The Studio sidebar
              (sanity/structure.ts) follows the same order. */}
          <SectionFour
            language={language}
            colorMode={colorMode}
            experience={data.experience}
          />
          <SectionSix
            language={language}
            colorMode={colorMode}
            projects={data.projects}
          />
          <SectionThree
            background={data.skillsBackground?.[colorMode]}
            language={language}
            colorMode={colorMode}
            skills={data.skills}
            experience={data.experience}
            projects={data.projects}
          />
          <SectionFive
            language={language}
            colorMode={colorMode}
            certificates={data.certificates}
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
