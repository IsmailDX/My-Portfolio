import React from "react";
import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { Experience } from "@/types/sanity";
import type { ColorMode } from "@/lib/preferences";

type Props = {
  experience: Experience;
  colorMode: ColorMode;
  /** 1–5: which character illustration stands beside the card. */
  body: number;
};

const FLAGS: Record<string, string> = {
  uae: "United Arab Emirates",
  egy: "Egypt",
};

const LABELS = {
  en: { company: "Company", status: "Employment status", period: "Employment period", duties: "Responsibilities" },
  ar: { company: "الشركة", status: "حالة التوظيف", period: "فترة العمل", duties: "المسؤوليات" },
};

// Where each character's visible figure sits in its 700px-tall image, as a
// fraction of the image height (measured from the art's alpha channel):
// `edge` is the transparent margin on the side facing out of the card,
// `body` how far the figure reaches towards the text. RTL mirrors the art,
// so it uses the other side. Placing figures by their visible edge keeps
// them inside the slide, so nothing is ever cut off.
const FIGURES: Record<number, { ltr: { edge: number; body: number }; rtl: { edge: number; body: number } }> = {
  1: { ltr: { edge: 0.087, body: 0.361 }, rtl: { edge: 0.119, body: 0.327 } },
  2: { ltr: { edge: 0, body: 0.514 }, rtl: { edge: 0.006, body: 0.407 } },
  3: { ltr: { edge: 0.066, body: 0.509 }, rtl: { edge: 0.106, body: 0.41 } },
  4: { ltr: { edge: 0.14, body: 0.307 }, rtl: { edge: 0.109, body: 0.299 } },
  5: { ltr: { edge: 0.18, body: 0.333 }, rtl: { edge: 0.18, body: 0.331 } },
};

const duties: PortableTextComponents = {
  block: { normal: ({ children }) => <p>{children}</p> },
};

// One job, in the original layout: a full-height character standing at the
// card's start edge, slightly taller than the card, with the details beside
// it. Everything is sized from the slide height (--exp-h), and the character
// is placed inside the slide, so it can never hang off the edge and be
// clipped. Below lg there is no room for the character and the card fills
// the slide.
const ExperienceCard = ({ experience, colorMode, body }: Props) => {
  const dark = colorMode === "dark";
  const isArabic = experience.language === "ar";
  const t = LABELS[isArabic ? "ar" : "en"];
  const flag = experience.country && FLAGS[experience.country];
  const figure = (FIGURES[body] ?? FIGURES[1])[isArabic ? "rtl" : "ltr"];
  // Text starts just past the figure; the card starts halfway into it.
  const textStart = Math.max(0.4, figure.body + 0.04);
  const layout = {
    "--fig-edge": figure.edge,
    "--text-start": textStart,
    "--card-start": textStart * 0.5,
  } as React.CSSProperties;

  const label = `text-[12px] w-full border-b pb-1 ${
    dark ? "text-white/80 border-white/20" : "text-black/70 border-black/20"
  }`;
  const value = "text-[14px] pt-2";

  return (
    <article
      style={layout}
      className={`exp-card relative w-full h-[460px] lg:h-[var(--exp-h)] [--exp-h:500px] ${
        isArabic ? "arabic" : ""
      } ${dark ? "text-white" : "text-black"}`}
    >
      {/* Card surface: inset top and bottom so the character stands taller. */}
      <div
        className={`absolute inset-x-0 inset-y-0 lg:inset-y-5 lg:start-[calc(var(--exp-h)*var(--card-start))] rounded-[30px] overflow-hidden ${
          dark ? "defer-bg bg-parallax3 bg-cover bg-center md:bg-fixed" : "bg-[#fafafa] border border-black/10 shadow-lg"
        }`}
      />

      <Image
        src={`/images/body${body}.webp`}
        alt=""
        width={400}
        height={700}
        sizes="290px"
        className={`hidden lg:block absolute top-0 start-[calc(var(--exp-h)*var(--fig-edge)*-1)] h-full w-auto object-contain select-none pointer-events-none ${
          isArabic ? "-scale-x-100" : ""
        }`}
      />

      <div
        className="absolute inset-x-0 inset-y-0 lg:inset-y-5 flex flex-col px-[8%] lg:px-0 lg:ps-[calc(var(--exp-h)*var(--text-start))] lg:pe-5 pt-8 lg:pt-9 pb-6"
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[20px] sm:text-[25px] font-bold leading-tight">{experience.jobTitle}</h3>
          {flag && (
            <Image
              src={`/images/${experience.country}.png`}
              width={600}
              height={500}
              alt={flag}
              title={flag}
              className="sm:w-[40px] w-[30px] h-auto mt-1 shrink-0"
            />
          )}
        </div>

        <dl className="pt-5 space-y-3">
          <Row label={t.company} labelClass={label} valueClass={value} value={experience.company} />
          <Row label={t.status} labelClass={label} valueClass={value} value={experience.employment_status} />
          <Row label={t.period} labelClass={label} valueClass={value} value={experience.employment_period} />
        </dl>

        {experience.responsibilities && (
          <div className="pt-3 flex flex-col min-h-0 flex-1">
            <p className={label}>{t.duties}</p>
            {/* Scrolls inside the card when a job has many points; Lenis
                leaves this scroll to the browser. */}
            <div
              data-lenis-prevent
              className={`exp-duties mt-2 min-h-0 flex-1 overflow-y-auto pe-2 space-y-1.5 text-[12.5px] leading-relaxed ${
                dark ? "text-white/90" : "text-black/80"
              }`}
            >
              <PortableText value={experience.responsibilities} components={duties} />
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

function Row({
  label,
  value,
  labelClass,
  valueClass,
}: {
  label: string;
  value?: string;
  labelClass: string;
  valueClass: string;
}) {
  if (!value?.trim()) return null;
  return (
    <div>
      <dt className={labelClass}>{label}</dt>
      <dd className={valueClass}>{value.trim()}</dd>
    </div>
  );
}

export default ExperienceCard;
