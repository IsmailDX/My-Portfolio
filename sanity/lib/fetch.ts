import "server-only";
import { client } from "./client";
import { storyPageQuery } from "./queries";
import type { StoryPageData } from "@/types/sanity";
import type { Language } from "@/lib/preferences";

// All Sanity fetches share this tag, so the /api/revalidate webhook can
// refresh every page the moment content is published in the Studio.
export const SANITY_CACHE_TAG = "sanity";

// Fallback refresh interval if the webhook is not configured (seconds).
export const REVALIDATE_SECONDS = 300;

export function getStoryPageData(language: Language) {
  return client.fetch<StoryPageData>(
    storyPageQuery,
    { language },
    { next: { revalidate: REVALIDATE_SECONDS, tags: [SANITY_CACHE_TAG] } }
  );
}

export type CvFile = { url: string; originalFilename?: string } | null;

// The CV uploaded under "CV & site settings" in the Studio, if any. Shares
// the cache tag, so publishing a new CV refreshes it via the webhook.
export function getCvFile() {
  // Skip Sanity's API CDN: right after a new CV is published it can briefly
  // serve the old answer, which would then be cached. The site caches this
  // lookup itself, so it rarely reaches Sanity.
  return client.withConfig({ useCdn: false }).fetch<CvFile>(
    `*[_id == "siteSettings"][0].cv.asset->{url, originalFilename}`,
    {},
    { next: { revalidate: REVALIDATE_SECONDS, tags: [SANITY_CACHE_TAG] } }
  );
}
