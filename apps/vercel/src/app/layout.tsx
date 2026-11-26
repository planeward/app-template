import type { Metadata } from "next";

import { PlanewardProvider, PlanewardThemeSync } from "@repo/planeward/client";
import { Toaster } from "@repo/ui/components/sonner";

import "@repo/ui/globals.css";

export const metadata: Metadata = {
  title: {
    default: "Planeward App",
    template: "%s · Planeward App",
  },
  description:
    "A starter app that runs inside Planeward: member experience, staff dashboard, permissions, API and webhooks.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // PlanewardThemeSync sets data-theme and the host's colours, radius and font on <html> after hydration.
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground min-h-dvh antialiased">
        <PlanewardProvider>
          <PlanewardThemeSync />
          {children}
          <Toaster position="bottom-center" />
        </PlanewardProvider>
      </body>
    </html>
  );
}
