import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ResearchHubClient } from "@/components/pages/ResearchHubClient";

export const metadata: Metadata = pageMeta("/research", "Research", "Chemistry research hub: structured study notes, curated literature and references on organic and physical chemistry.");

export default function ResearchPage() {
  return <ResearchHubClient />;
}
