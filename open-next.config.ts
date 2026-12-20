import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";
import kvNextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/kv-next-tag-cache";

// KV keeps everything on Cloudflare's free plan (no R2 or D1 needed).
// The memory queue is enough for the story pages' 5-minute revalidation
// on a site with this much traffic.
//
// Speed: cache interception answers cached pages before booting the Next.js
// server. Publishing in Sanity still refreshes them: the tag cache is checked
// on every hit. (KV is already cached at the edge, so OpenNext refuses a
// regional cache in front of it.)
export default defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  tagCache: kvNextTagCache,
  queue: memoryQueue,
  enableCacheInterception: true,
});
