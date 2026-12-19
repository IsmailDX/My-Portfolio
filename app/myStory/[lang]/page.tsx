import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AllSections from "@/components/sections/allSections";
import { getStoryPageData, REVALIDATE_SECONDS } from "@/sanity/lib/fetch";
import { LANGUAGES } from "@/lib/site";
import type { Language } from "@/lib/preferences";

// Both languages are prerendered at build time and refreshed in the
// background (or instantly via the Sanity webhook, see /api/revalidate).
export const revalidate = REVALIDATE_SECONDS;
export const dynamicParams = false;

type Props = { params: { lang: string } };

const isLanguage = (lang: string): lang is Language =>
  (LANGUAGES as readonly string[]).includes(lang);

export function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

const copy = {
  en: {
    title: "Ismail's Story",
    description:
      "The story of Ismail Hussein, software developer: education, technical skills, experience, certificates and projects.",
  },
  ar: {
    title: "قصة إسماعيل",
    description:
      "قصة إسماعيل حسين، مبرمج تطبيقات: التعليم والمهارات التقنية والخبرة والشهادات والمشاريع.",
  },
} as const;

export function generateMetadata({ params }: Props): Metadata {
  if (!isLanguage(params.lang)) return {};
  const { title, description } = copy[params.lang];

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: `/myStory/${params.lang}`,
      languages: { en: "/myStory/en", ar: "/myStory/ar" },
    },
    openGraph: {
      title,
      description,
      url: `/myStory/${params.lang}`,
      locale: params.lang === "ar" ? "ar_AE" : "en_US",
    },
  };
}

export default async function MyStoryPage({ params }: Props) {
  if (!isLanguage(params.lang)) notFound();
  const data = await getStoryPageData(params.lang);

  return (
    <div lang={params.lang} className="w-full h-[100svh]">
      <AllSections data={data} language={params.lang} />
    </div>
  );
}
