import "server-only";
import { client } from "./client";
import { cvQuery, storyPageQuery } from "./queries";
import type { Experience, StoryPageData } from "@/types/sanity";
import type { Language } from "@/lib/preferences";
import { formatMonthYear, formatPeriod } from "@/lib/dates";
import { employmentLabel } from "@/lib/employment";

// All Sanity fetches share this tag, so the /api/revalidate webhook can
// refresh every page the moment content is published in the Studio.
export const SANITY_CACHE_TAG = "sanity";

// Fallback refresh interval if the webhook is not configured (seconds).
export const REVALIDATE_SECONDS = 300;

// What the query returns before dates and labels are written out.
type RawStoryPageData = Omit<StoryPageData, "education" | "experience"> & {
  education: (StoryPageData["education"][number] & { graduated?: string })[];
  experience: (Omit<Experience, "language" | "employment_status" | "employment_period"> & {
    employmentType?: string;
    startDate?: string;
    endDate?: string;
    current?: boolean;
  })[];
};

export async function getStoryPageData(language: Language): Promise<StoryPageData> {
  const raw = await client.fetch<RawStoryPageData>(
    storyPageQuery,
    { language },
    { next: { revalidate: REVALIDATE_SECONDS, tags: [SANITY_CACHE_TAG] } }
  );

  // Dates and employment types are stored as values in the Studio, and
  // written out here in the page's language.
  return {
    ...raw,
    education: raw.education.map(({ graduated, ...item }) => ({
      ...item,
      graduateDate: formatMonthYear(graduated, language),
    })),
    experience: raw.experience.map(
      ({ employmentType, startDate, endDate, current, ...item }) => ({
        ...item,
        language,
        employment_status: employmentLabel(employmentType, language),
        employment_period: formatPeriod(startDate, endDate, current, language),
      })
    ),
  };
}

export type CvFile = { url: string; originalFilename?: string } | null;

// The CV uploaded under "Contact & CV" in the Studio, if any. Shares
// the cache tag, so publishing a new CV refreshes it via the webhook.
export function getCvFile() {
  // Skip Sanity's API CDN: right after a new CV is published it can briefly
  // serve the old answer, which would then be cached. The site caches this
  // lookup itself, so it rarely reaches Sanity.
  return client.withConfig({ useCdn: false }).fetch<CvFile>(
    cvQuery,
    {},
    { next: { revalidate: REVALIDATE_SECONDS, tags: [SANITY_CACHE_TAG] } }
  );
}
