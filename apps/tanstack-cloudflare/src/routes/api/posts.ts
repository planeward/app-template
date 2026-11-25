import { createFileRoute } from "@tanstack/react-router";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { getDb, posts } from "@/db";
import { jsonError } from "@/lib/api";
import { requireViewer } from "@/lib/planeward";

const createPostSchema = z.object({
  body: z.string().trim().min(1, "Write something first.").max(500),
});

const postIdSchema = z.uuid("Invalid post id.");

/** Latest posts in the viewer's channel, scoped by verified claims only. */
async function GET(request: Request) {
  const auth = await requireViewer(request);
  if (!auth.ok) return auth.response;
  const { viewer } = auth;

  if (!viewer.channelId) {
    return jsonError(400, "The board is only available in a channel.");
  }

  const rows = await getDb()
    .select()
    .from(posts)
    .where(
      and(
        eq(posts.installationId, viewer.installationId),
        eq(posts.channelId, viewer.channelId)
      )
    )
    .orderBy(desc(posts.createdAt))
    .limit(50);

  return Response.json({ data: rows });
}

/** Needs the community permission `posts.create`. */
async function POST(request: Request) {
  const auth = await requireViewer(request, { permission: "posts.create" });
  if (!auth.ok) return auth.response;
  const { viewer } = auth;

  if (!viewer.channelId) {
    return jsonError(400, "The board is only available in a channel.");
  }

  const parsed = createPostSchema.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid post.");
  }

  // Installation, channel and author come from the verified token, never the body.
  const [post] = await getDb()
    .insert(posts)
    .values({
      installationId: viewer.installationId,
      channelId: viewer.channelId,
      authorId: viewer.sub,
      authorName: viewer.name,
      body: parsed.data.body,
    })
    .returning();

  return Response.json({ data: post }, { status: 201 });
}

/**
 * `DELETE /api/posts?id=<post id>`: needs the community permission
 * `posts.delete_any`. Only posts in the viewer's installation and channel match.
 */
async function DELETE(request: Request) {
  const auth = await requireViewer(request, { permission: "posts.delete_any" });
  if (!auth.ok) return auth.response;
  const { viewer } = auth;

  if (!viewer.channelId) {
    return jsonError(400, "The board is only available in a channel.");
  }

  const id = postIdSchema.safeParse(
    new URL(request.url).searchParams.get("id")
  );
  if (!id.success) return jsonError(400, "Invalid post id.");

  const deleted = await getDb()
    .delete(posts)
    .where(
      and(
        eq(posts.id, id.data),
        eq(posts.installationId, viewer.installationId),
        eq(posts.channelId, viewer.channelId)
      )
    )
    .returning({ id: posts.id });

  if (deleted.length === 0) return jsonError(404, "Post not found.");
  return new Response(null, { status: 204 });
}

export const Route = createFileRoute("/api/posts")({
  server: {
    handlers: {
      GET: ({ request }) => GET(request),
      POST: ({ request }) => POST(request),
      DELETE: ({ request }) => DELETE(request),
    },
  },
});
