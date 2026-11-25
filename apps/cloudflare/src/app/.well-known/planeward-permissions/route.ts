import { permissions } from "@/lib/permissions";

/**
 * Public on purpose: Planeward fetches this on install and when staff press
 * "Refresh permissions" on the workspace Apps page, and caches the result.
 * Check it with `pnpm --filter @repo/cloudflare exec planeward permissions`.
 */
export function GET() {
  return Response.json(permissions, {
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
