import { createFileRoute } from "@tanstack/react-router";

import { permissions } from "@/lib/permissions";

/**
 * Public on purpose: Planeward fetches this on install and when staff press
 * "Refresh permissions" on the workspace Apps page, and caches the result.
 * Check it with `pnpm --filter @repo/tanstack-cloudflare exec planeward permissions`.
 */
function GET() {
  return Response.json(permissions, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}

export const Route = createFileRoute("/.well-known/planeward-permissions")({
  server: { handlers: { GET: () => GET() } },
});
