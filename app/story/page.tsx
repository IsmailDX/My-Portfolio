import StoryPage, { storyMetadata } from "@/components/story/StoryPage";

// Static, refreshed every 5 minutes (REVALIDATE_SECONDS) or instantly by the
// Sanity webhook (/api/revalidate).
export const revalidate = 300;

export const metadata = storyMetadata("en");

export default function EnglishStoryPage() {
  return <StoryPage language="en" />;
}
