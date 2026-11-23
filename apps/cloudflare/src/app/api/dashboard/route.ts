import { desc, eq } from "drizzle-orm";

import { getDb, installations, webhookDeliveries } from "@/db";
import { requireViewer } from "@/lib/planeward";

/** Staff only: this installation's record and its recent webhook deliveries. */
export async function GET(request: Request) {
  const auth = await requireViewer(request, { role: "admin" });
  if (!auth.ok) return auth.response;
  const { installationId } = auth.viewer;

  const [[installation], deliveries] = await Promise.all([
    getDb()
      .select()
      .from(installations)
      .where(eq(installations.id, installationId))
      .limit(1),
    getDb()
      .select()
      .from(webhookDeliveries)
      .where(eq(webhookDeliveries.installationId, installationId))
      .orderBy(desc(webhookDeliveries.receivedAt))
      .limit(20),
  ]);

  return Response.json({
    data: { installation: installation ?? null, deliveries },
  });
}
