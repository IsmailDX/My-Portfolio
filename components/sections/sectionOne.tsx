"use client";
import React from "react";
import Image from "next/image";
import type { ColorImage, Content, Education, IntroSettings, Media } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import { sanityLoader } from "@/lib/sanityImage";
import AnimatedContainer from "../shared/AnimatedContainer";
import IntroScreen from "./intro/IntroScreen";

type Props = {
  items: Media[];
  content: Content[];
  colorImages: ColorImage[];
  education: Education[];
  // Background videos uploaded in the Studio (Site settings).
  settings?: IntroSettings;
  language: Language;
  colorMode: ColorMode;
  // True once the intro loading screen is gone, so the title art animates in
  // when the visitor can actually see it.
  introReady: boolean;
  // Called when the title artwork has loaded (or failed).
  onTitleArtLoad: () => void;
};

const SectionOne = ({
  items,
  content,
  colorImages,
  education,
  settings,
  language,
  colorMode,
  introReady,
  onTitleArtLoad,
}: Props) => {
  const hero = items.find((item) => item.language === language);
  const background = colorImages.find(
    (item) => item.name === `section1BodyImage-1-${colorMode}`
  );
  const body = content.find((item) => item.name === `section1Body-${language}`);

  if (!hero) return null;

  return (
    <section>
      <div
        className={`w-full h-full flex justify-center relative bg-cover md:bg-fixed bg-center bg-no-repeat bg-white${
          colorMode === "dark" ? " bg-parallax" : ""
        }`}
      >
        {/* Softens the edge where the hero meets this band: the bottom of the
            hero fades into the band's own colour. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-full inset-x-0 h-[16svh] bg-gradient-to-b from-transparent ${
            colorMode === "dark" ? "to-[#0c151b]" : "to-white"
          }`}
        />
        {/* Slides in with a transform rather than a margin: same motion, but
            it doesn't re-layout the page every frame (no layout shift). */}
        <AnimatedContainer
          initialClassName="opacity-0 translate-x-36"
          transitionClassName="transition-all delay-[300ms] duration-[600ms]"
          whileInViewClassName="opacity-100 translate-x-0"
          className={`absolute w-full h-fit flex-shrink object-contain z-10 select-none ${
            language === "ar"
              ? "md:w-[450px] sm:w-[400px] sm:pl-0 w-[300px] px-[12%]"
              : "lg:w-[830px] md:w-[720px] sm:w-[600px] w-[500px]"
          }`}
          active={introReady}
          once
        >
          {hero.image && (
            <Image
              loader={sanityLoader}
              src={hero.image}
              alt=""
              width={720}
              height={720}
              sizes={
                language === "ar"
                  ? "(max-width: 640px) 300px, 450px"
                  : "(max-width: 640px) 500px, 830px"
              }
              className={`absolute object-contain z-10 select-none ${
                language === "ar"
                  ? "md:w-[450px] sm:w-[400px] w-[300px] sm:-top-56 -top-36"
                  : "lg:w-[830px] md:w-[720px] sm:w-[600px] w-[500px] lg:-top-48 md:-top-44 sm:-top-36 -top-24"
              }`}
              onLoad={onTitleArtLoad}
              onError={onTitleArtLoad}
              priority
            />
          )}
        </AnimatedContainer>
        <div className="relative w-full h-full max-w-[2440px]">
          {/* Introduction and Education as a site-of-grace menu over a looping
              scene, with the name in its title bar. It starts under the title
              art: the scene fades in out of the cloud band, so the hero flows
              into it without an edge. */}
          <div aria-hidden="true" className="sm:h-36 h-24" />
          <IntroScreen
            body={body}
            education={education}
            background={background}
            settings={settings}
            language={language}
            colorMode={colorMode}
          />
        </div>
      </div>
    </section>
  );
};

export default SectionOne;
