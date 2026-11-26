import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import { PlanewardProvider, PlanewardThemeSync } from "@repo/planeward/client";
import { Toaster } from "@repo/ui/components/sonner";
import appCss from "@repo/ui/globals.css?url";

import { APP_NAME } from "@/lib/title";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "A starter app that runs inside Planeward: member experience, staff dashboard, permissions, API and webhooks.",
      },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    // PlanewardThemeSync sets data-theme and the host's colours, radius and font on <html> after hydration.
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="bg-background text-foreground min-h-dvh antialiased">
        <PlanewardProvider>
          <PlanewardThemeSync />
          {children}
          <Toaster position="bottom-center" />
        </PlanewardProvider>
        <Scripts />
      </body>
    </html>
  );
}
