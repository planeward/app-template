import { useEffect } from "react";

import { Link } from "@tanstack/react-router";

import { usePlaneward } from "@repo/planeward/client";
import { Button, buttonVariants } from "@repo/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Skeleton } from "@repo/ui/components/skeleton";

/**
 * Renders `children` once the Planeward handshake is ready, and a clear state
 * for every other status (outside an iframe, connecting, error).
 */
export function FrameGate({ children }: { children: React.ReactNode }) {
  const { status, error } = usePlaneward();

  useEffect(() => {
    if (status === "error") console.error("[planeward]", error);
  }, [status, error]);

  if (status === "ready") return children;

  if (status === "connecting") {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <span className="sr-only">Connecting to Planeward…</span>
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (status === "not-framed") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Open this inside a Planeward community</CardTitle>
          <CardDescription>
            This page only works in the Planeward iframe, where the host hands
            it a signed viewer token.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/" className={buttonVariants({ variant: "outline" })}>
            Go to setup
          </Link>
        </CardContent>
      </Card>
    );
  }

  // The SDK already retried; keep the reason in the console, not on screen.
  return (
    <Card role="status">
      <CardHeader>
        <CardTitle>Still loading</CardTitle>
        <CardDescription>
          This is taking longer than usual. Reload to try again.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Reload
        </Button>
      </CardContent>
    </Card>
  );
}
