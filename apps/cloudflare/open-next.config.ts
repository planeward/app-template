import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// The app has no ISR or "use cache", so prerendered pages are served read-only
// from the Worker's static assets: no R2, queue or tag cache.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
