import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";

// Studio is a static single-page app; prerender the shell once.
export const dynamic = "force-static";

export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
