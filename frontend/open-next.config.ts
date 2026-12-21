import { defineCloudflareConfig } from "@opennextjs/cloudflare"
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache"
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue"

/**
 * OpenNext Cloudflare adapter configuration.
 *
 * The site uses time-based revalidation (site settings refresh every
 * 5 minutes), so the incremental cache must be writable: R2 stores
 * regenerated pages, and the Durable Object queue de-duplicates
 * concurrent revalidations. The read-only static-assets cache would
 * serve stale pages once their TTL expires.
 *
 * No tag cache is configured: the app does not use revalidateTag /
 * revalidatePath.
 */
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  queue: doQueue,
  // Serve warm cache hits without booting the full Next.js server.
  enableCacheInterception: true,
})
