import { createFileRoute } from "@tanstack/react-router";

import { DashboardView } from "@/components/dashboard-view";
import { pageTitle } from "@/lib/title";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [pageTitle("Dashboard")] }),
  component: DashboardView,
});
