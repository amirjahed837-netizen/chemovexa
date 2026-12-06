import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ProgrammingHubClient } from "@/components/pages/ProgrammingHubClient";

export const metadata: Metadata = pageMeta("/programming", "Programming", "Programming projects, open-source work and engineering practices by a chemistry student building scientific software.");

export default function ProgrammingPage() {
  return <ProgrammingHubClient />;
}
