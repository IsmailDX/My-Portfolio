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
