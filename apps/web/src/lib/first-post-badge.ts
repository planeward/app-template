import {
  PlanewardApiError,
  type AppWebhookEnvelope,
  type CommunityBadgeWrite,
  type PlanewardClient,
} from "@planeward/sdk/server";

export const FIRST_POST_BADGE: CommunityBadgeWrite = {
  key: "first-post",
  name: "First post",
  color: "#f59e0b",
  description: "Posted their first message in the community.",
};

/** Where the notification opens the app: a path on the app's own origin. */
export const FIRST_POST_NOTIFICATION_HREF = "/experience?celebrate=first-post";

export type FirstPostRecord = {
  messageId: string;
  badgeAwardedAt: Date | null;
};

/** Storage for the example. The app backs it with its own database. */
export type FirstPostStore = {
  /**
   * Record `messageId` as the member's first post unless one is already
   * recorded, then return the stored row (this message's, or the earlier one).
   */
  recordFirstPost: (post: {
    installationId: string;
    memberId: string;
    messageId: string;
    postedAt: Date;
  }) => Promise<FirstPostRecord>;
  markBadgeAwarded: (installationId: string, memberId: string) => Promise<void>;
};

/**
 * The API calls the example needs: the badge calls
 * (`COMMUNITY_BADGES_WRITE`) and one notification
 * (`COMMUNITY_NOTIFICATIONS_WRITE`).
 */
export type BadgeApi = {
  community: {
    notifications: Pick<PlanewardClient["community"]["notifications"], "send">;
    badges: Pick<PlanewardClient["community"]["badges"], "upsert">;
    members: {
      badges: Pick<PlanewardClient["community"]["members"]["badges"], "award">;
    };
  };
};

export type FirstPostBadgeDeps = {
  store: FirstPostStore;
  /** Client for the webhook's (signed) installation. */
  planeward: (installationId: string) => BadgeApi;
};

/**
 * `onEvent` handler: award the "First post" badge on a member's first message.
 * Needs `COMMUNITY_MESSAGES_READ` (to receive `community.message.created`) and
 * `COMMUNITY_BADGES_WRITE`, then tells the member with one notification
 * (`COMMUNITY_NOTIFICATIONS_WRITE`). Retry-safe: the delivery is deduped
 * upstream, the badge upsert and award are idempotent, the notification's
 * `key` makes a repeated send a no-op, and `badgeAwardedAt` is only set after
 * both succeed, so a failed attempt is finished on retry.
 */
export async function awardFirstPostBadge(
  envelope: AppWebhookEnvelope,
  { store, planeward }: FirstPostBadgeDeps
): Promise<void> {
  if (envelope.event !== "community.message.created") return;
  const { data } = envelope;
  if (data.authorKind !== "member" || !data.memberId) return;

  const { installationId } = envelope;
  const memberId = data.memberId;
  const first = await store.recordFirstPost({
    installationId,
    memberId,
    messageId: data.id,
    postedAt: new Date(data.createdAt),
  });
  // Not this member's first message, or already awarded.
  if (first.messageId !== data.id || first.badgeAwardedAt) return;

  const pw = planeward(installationId);
  try {
    const { data: badge } = await pw.community.badges.upsert(FIRST_POST_BADGE);
    await pw.community.members.badges.award(memberId, badge.id);
  } catch (error) {
    if (error instanceof PlanewardApiError && error.missingScope) {
      // A retry can't fix a missing scope; don't make Planeward retry.
      console.warn(
        `[first-post] installation ${installationId} did not grant ${error.missingScope}; skipping the badge.`
      );
      return;
    }
    throw error;
  }
  try {
    await pw.community.notifications.send({
      memberIds: [memberId],
      body: "You earned the First post badge. Welcome to the conversation!",
      href: FIRST_POST_NOTIFICATION_HREF,
      key: "first-post-badge",
    });
  } catch (error) {
    if (error instanceof PlanewardApiError && error.missingScope) {
      // The badge is already awarded; the notification is a nice-to-have.
      console.warn(
        `[first-post] installation ${installationId} did not grant ${error.missingScope}; skipping the notification.`
      );
    } else {
      throw error;
    }
  }
  await store.markBadgeAwarded(installationId, memberId);
}
