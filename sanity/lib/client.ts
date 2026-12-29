// Import from @sanity/client, not "next-sanity": the next-sanity entry also
// registers its live-preview and visual-editing client components, which
// made every story page download the whole Sanity client (~60 KB) for nothing.
import { createClient } from "@sanity/client";
import { apiVersion, dataset, projectId } from "../env";

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Not Sanity's API CDN: right after a publish it can briefly serve the old
  // answer, which the refreshed page would then keep until its next refresh.
  // The site caches these lookups itself, so they rarely reach Sanity.
  useCdn: false,
  perspective: "published",
});
