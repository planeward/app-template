"use client";

import { can } from "@repo/planeward/client";

import { useViewerClaims } from "@/lib/use-viewer-claims";

import { Board } from "./board";
import { FirstPostBanner } from "./first-post-banner";
import { FrameGate } from "./frame-gate";
import { ViewerCard } from "./viewer-card";

function ExperienceContent({
  celebrateFirstPost,
}: {
  celebrateFirstPost: boolean;
}) {
  // Community permissions from the token payload decide what to show; the API
  // enforces them.
  const claims = useViewerClaims();
  return (
    <>
      {celebrateFirstPost ? <FirstPostBanner /> : null}
      <ViewerCard />
      <Board
        canPost={can(claims, "posts.create")}
        canDeleteAny={can(claims, "posts.delete_any")}
      />
    </>
  );
}

export function ExperienceView({
  celebrateFirstPost = false,
}: {
  celebrateFirstPost?: boolean;
}) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-4 sm:p-6">
      <FrameGate>
        <ExperienceContent celebrateFirstPost={celebrateFirstPost} />
      </FrameGate>
    </main>
  );
}
