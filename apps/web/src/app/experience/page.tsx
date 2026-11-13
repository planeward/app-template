import type { Metadata } from "next";

import { ExperienceView } from "../_components/experience-view";

export const metadata: Metadata = { title: "Experience" };

export default async function ExperiencePage({
  searchParams,
}: PageProps<"/experience">) {
  // A notification deep link: `/experience?celebrate=first-post`. Anyone can
  // craft this URL, so it only switches on fixed copy and never changes data.
  const { celebrate } = await searchParams;
  return <ExperienceView celebrateFirstPost={celebrate === "first-post"} />;
}
