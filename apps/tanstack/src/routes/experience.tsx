import { createFileRoute } from "@tanstack/react-router";

import { ExperienceView } from "@/components/experience-view";
import { pageTitle } from "@/lib/title";

export const Route = createFileRoute("/experience")({
  // A notification deep link: `/experience?celebrate=first-post`. Anyone can
  // craft this URL, so it only switches on fixed copy and never changes data.
  validateSearch: (search): { celebrate?: "first-post" } =>
    search.celebrate === "first-post" ? { celebrate: "first-post" } : {},
  head: () => ({ meta: [pageTitle("Experience")] }),
  component: ExperiencePage,
});

function ExperiencePage() {
  const { celebrate } = Route.useSearch();
  return <ExperienceView celebrateFirstPost={celebrate === "first-post"} />;
}
