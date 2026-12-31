"use client";
import React, { useRef } from "react";
import Image from "next/image";
import { PortableText } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/react";
import type { Education, SanityImage } from "@/types/sanity";
import type { ColorMode, Language } from "@/lib/preferences";
import { sanityLoader } from "@/lib/sanityImage";
import { useInView } from "@/lib/useInView";
import { trackEvent } from "@/components/shared/Analytics";
import BackgroundVideo from "../contact/BackgroundVideo";
import PsGlyph from "@/components/shared/PsGlyph";

type Props = {
  heading?: string | null;
  body?: PortableTextBlock[] | null;
  education: Education[];
  // Shown while the video loads, or when there is none.
  background?: SanityImage | null;
  // Looping background video for the current theme.
  video?: string | null;
  language: Language;
  colorMode: ColorMode;
};

const CV_PATH = "/cv";

const copy = {
  en: {
    name: "Ismail Hussein",
    // Non-breaking spaces: on phones it wraps between the two parts.
    role: "Full-Stack Developer · Golden\u00a0Visa\u00a0Holder",
    education: "Education",
    cv: "View CV",
    next: "Continue",
  },
  ar: {
    name: "إسماعيل حسين",
    role: "مطوّر ويب متكامل · حاصل\u00a0على\u00a0الإقامة\u00a0الذهبية",
    education: "التعليم",
    cv: "السيرة الذاتية",
    next: "متابعة",
  },
} as const;

// "Graduated March 2023" → "March 2023": the menu row says what it is.
const graduationDate = (value?: string) =>
  value?.replace(/^\s*(graduated|تخرجت|تخرج)\s*/i, "").trim() || value;

// A site of grace: a spindle of golden light over its little mound.
const GraceIcon = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M16 2.5 17.4 16 16 24.5 14.6 16Z" />
    <path d="M8.5 16.6 15 16 23.5 16.6 15 17.2Z" opacity="0.55" />
    <path d="M7 28.5c2.4-2 5.6-3 9-3s6.6 1 9 3" fill="none" strokeWidth="1.4" />
  </svg>
);

// Introduction and Education as the menu you get when resting at a site of
// grace: the scene plays full-screen, a dark panel on one side holds a title
// bar (framed icon, name and role, where the game names the grace), the lore,
// and the education records as menu rows that light up like the in-game
// cursor, with button prompts in the bottom corner.
const IntroScreen = ({ heading, body, education, background, video, language, colorMode }: Props) => {
  const t = copy[language];
  const isArabic = language === "ar";
  const ref = useRef<HTMLElement>(null);
  const revealed = useInView(ref, { once: true, rootMargin: "0px 0px -25% 0px" });

  return (
    <section
      ref={ref}
      dir={isArabic ? "rtl" : "ltr"}
      data-defer-bg
      data-revealed={revealed}
      aria-label={heading || t.name}
      className={`er-intro ${colorMode === "light" ? "er-intro-light" : ""} ${isArabic ? "arabic" : ""}`}
    >
      {/* The scene rises out of the cloud band above (masked at the top). */}
      <div className="er-intro-media" aria-hidden="true">
        {background?.image && (
          <Image
            loader={sanityLoader}
            src={background.image}
            alt=""
            fill
            sizes="100vw"
            className="object-cover select-none"
            placeholder={background.lqip ? "blur" : "empty"}
            blurDataURL={background.lqip ?? undefined}
          />
        )}
        {video && <BackgroundVideo key={video} src={video} />}
      </div>
      <div className="er-intro-shade" aria-hidden="true" />

      <div className="er-intro-panel">
        <div className="er-intro-titlebar">
          <span className="er-intro-icon">
            <GraceIcon />
          </span>
          <div>
            <h1 className="er-intro-title">{t.name}</h1>
            <p className={`er-intro-role ${isArabic ? "" : "font-mantinia"}`}>{t.role}</p>
          </div>
        </div>

        <div className="er-intro-body">
          {body && body.length > 0 && (
            <div>
              {heading && <h2 className="er-intro-label">{heading}</h2>}
              <div className="er-intro-lore">
                <PortableText value={body} />
              </div>
            </div>
          )}

          {education.length > 0 && (
            <div className="er-intro-menu">
              <h3 className="er-intro-label">{t.education}</h3>
              <ul>
                {education.map((item, index) => (
                  <li
                    key={item._id}
                    className="er-intro-row"
                    style={{ transitionDelay: `${500 + index * 160}ms` }}
                  >
                    <div className="er-intro-row-top">
                      <p className="er-intro-row-title">{item.name}</p>
                      {item.graduateDate && (
                        <p className="er-intro-row-date">{graduationDate(item.graduateDate)}</p>
                      )}
                    </div>
                    <p className="er-intro-row-meta">
                      {[item.schoolName, item.graduateLocation].filter(Boolean).join(" · ")}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

      </div>

      {/* Button prompts in the bottom corner, as in the game's menus. */}
      <div className="er-intro-prompts">
        <a
          href={CV_PATH}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("cv_view", { link_url: CV_PATH })}
          className="er-intro-prompt"
        >
          <PsGlyph shape="triangle" />
          <span>:{t.cv}</span>
        </a>
        <a href="#experience" className="er-intro-prompt">
          <PsGlyph shape="cross" />
          <span>:{t.next}</span>
        </a>
      </div>
    </section>
  );
};

export default IntroScreen;
