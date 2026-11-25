import { eq, sql } from "drizzle-orm";

import { createPlanewardServer } from "@repo/planeward/server";

import { getDb, installations, webhookDeliveries } from "@/db";

import type { AppPermission } from "./permissions";

export {
  planewardForInstallation,
  planewardForViewer,
} from "@repo/planeward/server";

/**
 * `requireViewer` and `handlePlanewardWebhook`, backed by this app's database.
 * `requireViewer`'s `permission` option takes this app's declared keys.
 */
export const { requireViewer, handlePlanewardWebhook } =
  createPlanewardServer<AppPermission>({
    async isUninstalled(installationId) {
      const [installation] = await getDb()
        .select({ uninstalledAt: installations.uninstalledAt })
        .from(installations)
        .where(eq(installations.id, installationId))
        .limit(1);
      return Boolean(installation?.uninstalledAt);
    },
    async claimDelivery(delivery) {
      const inserted = await getDb()
        .insert(webhookDeliveries)
        .values(delivery)
        .onConflictDoNothing()
        .returning({ deliveryId: webhookDeliveries.deliveryId });
      return inserted.length > 0;
    },
    async releaseDelivery(deliveryId) {
      await getDb()
        .delete(webhookDeliveries)
        .where(eq(webhookDeliveries.deliveryId, deliveryId));
    },
    async updateInstallation(installationId, apply) {
      await getDb().transaction(async (tx) => {
        // Serializes concurrent deliveries for one installation, including
        // the first ones, when there is no row yet to lock FOR UPDATE.
        await tx.execute(
          sql`select pg_advisory_xact_lock(hashtextextended(${installationId}, 0))`
        );
        const [existing] = await tx
          .select()
          .from(installations)
          .where(eq(installations.id, installationId))
          .limit(1);
        const { id, ...next } = apply(existing ?? null);
        await tx
          .insert(installations)
          .values({ id, ...next })
          .onConflictDoUpdate({ target: installations.id, set: next });
      });
    },
  });
