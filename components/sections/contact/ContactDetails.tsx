"use client";
import React from "react";
import { FaGithub, FaPhoneAlt, FaLinkedin, FaInstagram } from "react-icons/fa";
import { AiOutlineMail } from "react-icons/ai";
import { trackEvent } from "@/components/shared/Analytics";
import type { ColorMode, Language } from "@/lib/preferences";
import { CONTACT_EMAIL, SOCIAL_PROFILES } from "@/lib/site";

type Props = {
  colorMode: ColorMode;
  language: Language;
};

const PHONE = "+971506491630";
// Always the latest CV: uploaded in the Studio, or the bundled copy.
const CV_PATH = "/cv";

const icons = { LinkedIn: FaLinkedin, GitHub: FaGithub, Instagram: FaInstagram };
const socials = SOCIAL_PROFILES.map((profile) => ({ ...profile, Icon: icons[profile.label] }));

const text = {
  en: {
    intro: "Prefer to reach out directly? Email or call me, or take my CV with you.",
    email: "Email",
    phone: "Phone",
    cv: "Download CV",
    elsewhere: "Find me on",
  },
  ar: {
    intro: "تفضّل التواصل مباشرة؟ راسلني أو اتصل بي، أو حمّل سيرتي الذاتية.",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    cv: "تحميل السيرة الذاتية",
    elsewhere: "تجدني على",
  },
} as const;

// Direct ways to reach me, shown beside the contact form.
const ContactDetails = ({ colorMode, language }: Props) => {
  const t = text[language];
  const dark = colorMode === "dark";
  const isArabic = language === "ar";

  const muted = dark ? "text-white/60" : "text-black/60";
  const label = `text-[11px] uppercase tracking-[0.2em] ${
    dark ? "text-[#d9b66a]/80" : "text-[#7a5a1c]"
  } ${isArabic ? "arabic !tracking-normal text-xs" : ""}`;
  const tile = `flex items-center justify-center shrink-0 rounded-lg border backdrop-blur-lg transition-colors duration-200 ${
    dark
      ? "border-[#d9b66a]/30 bg-black/30 text-[#f0d898] group-hover:border-[#f9e686]/70"
      : "border-black/15 bg-white/50 text-black group-hover:border-black/50"
  }`;
  const value = `select-text break-all transition-colors duration-200 group-hover:underline underline-offset-4 ${
    dark ? "text-white group-hover:text-[#f9e686]" : "text-black"
  }`;

  const rows = [
    { href: `mailto:${CONTACT_EMAIL}`, label: t.email, value: CONTACT_EMAIL, Icon: AiOutlineMail },
    { href: `tel:${PHONE}`, label: t.phone, value: PHONE, Icon: FaPhoneAlt },
  ];

  return (
    <address dir={isArabic ? "rtl" : "ltr"} className="not-italic flex flex-col gap-7 text-start">
      <p className={`${muted} leading-relaxed max-w-[38ch] ${isArabic ? "arabic" : ""}`}>
        {t.intro}
      </p>

      <ul className="flex flex-col gap-4">
        {rows.map(({ href, label: rowLabel, value: rowValue, Icon }) => (
          <li key={href}>
            <a
              href={href}
              className="group flex items-center gap-4"
            >
              <span className={`${tile} w-11 h-11`}>
                <Icon aria-hidden="true" className="w-[18px] h-[18px]" />
              </span>
              <span className="flex flex-col items-start min-w-0">
                <span className={label}>{rowLabel}</span>
                <span dir="ltr" className={value}>
                  {rowValue}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <a
        href={CV_PATH}
        target="_blank"
        rel="noopener noreferrer"
        download="Ismail-Hussein-CV.pdf"
        // GA4's standard download event, so it shows in its reports.
        onClick={() =>
          trackEvent("file_download", { file_name: "Ismail-Hussein-CV.pdf", link_url: CV_PATH })
        }
        className={`er-button w-full ${dark ? "" : "er-light"} ${isArabic ? "arabic" : ""}`}
      >
        {t.cv}
      </a>

      <div className="flex flex-col gap-3">
        <span className={label}>{t.elsewhere}</span>
        <ul className="grid grid-cols-3 gap-3">
          {socials.map(({ label: name, href, Icon }) => (
            <li key={name}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                // Lights up like the form's Submit button (.er-glow).
                className={`er-glow ${dark ? "" : "er-light"} flex items-center justify-center rounded-lg border backdrop-blur-lg ${
                  dark ? "bg-black/30" : "bg-white/50"
                } h-12 gap-2 px-2 text-sm`}
              >
                <Icon aria-hidden="true" className="w-5 h-5" />
                <span className="er-glow-label hidden sm:inline">
                  {name}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </address>
  );
};

export default ContactDetails;
