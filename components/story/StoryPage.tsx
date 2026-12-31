import type { Metadata } from "next";
import AllSections from "@/components/sections/allSections";
import JsonLd from "@/components/seo/JsonLd";
import { getStoryPageData } from "@/sanity/lib/fetch";
import { OG_IMAGE, STORY_PATHS, profilePageGraph, siteGraph } from "@/lib/site";
import type { Language } from "@/lib/preferences";

const copy = {
  en: {
    title: "Ismail Hussein's Story — IsmailDX, Software Engineer",
    description:
      "Meet Ismail Hussein (IsmailDX), a software engineer in the UAE building fast, polished web apps with Next.js, React and TypeScript. Explore his education, skills, experience, certificates and projects.",
  },
  ar: {
    title: "قصة إسماعيل حسين — IsmailDX، مهندس برمجيات",
    description:
      "تعرّف على إسماعيل حسين (IsmailDX)، مهندس برمجيات في الإمارات يبني تطبيقات ويب سريعة ومتقنة باستخدام Next.js وReact وTypeScript. اكتشف تعليمه ومهاراته وخبراته وشهاداته ومشاريعه.",
  },
} as const;

export function storyMetadata(language: Language): Metadata {
  const { title, description } = copy[language];
  const path = STORY_PATHS[language];

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: path,
      languages: {
        en: STORY_PATHS.en,
        ar: STORY_PATHS.ar,
        "x-default": STORY_PATHS.en,
      },
    },
    openGraph: {
      type: "profile",
      firstName: "Ismail",
      lastName: "Hussein",
      siteName: "IsmailDX",
      title,
      description,
      url: path,
      locale: language === "ar" ? "ar_AE" : "en_US",
      alternateLocale: language === "ar" ? "en_US" : "ar_AE",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

// Shared by /story (English) and /ar/story (Arabic).
export default async function StoryPage({ language }: { language: Language }) {
  const data = await getStoryPageData(language);

  return (
    <div lang={language} className="w-full h-[100svh]">
      <JsonLd graph={[...siteGraph(), profilePageGraph(language, copy[language].title)]} />
      <AllSections data={data} language={language} />
    </div>
  );
}
