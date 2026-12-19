import type { MetadataRoute } from "next";
import { LANGUAGES, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(
    LANGUAGES.map((lang) => [lang, `${SITE_URL}/myStory/${lang}`])
  );

  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    ...LANGUAGES.map((lang) => ({
      url: `${SITE_URL}/myStory/${lang}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages },
    })),
  ];
}
