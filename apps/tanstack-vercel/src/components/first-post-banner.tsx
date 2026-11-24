import { PartyPopper } from "lucide-react";

import { Card, CardContent } from "@repo/ui/components/card";

/** Shown when a member opens the "First post badge" notification. */
export function FirstPostBanner() {
  return (
    <Card role="status">
      <CardContent className="flex items-center gap-3">
        <PartyPopper className="size-5 shrink-0" aria-hidden />
        <p className="text-sm">
          <span className="font-medium">You earned the First post badge.</span>{" "}
          Welcome to the conversation!
        </p>
      </CardContent>
    </Card>
  );
}
