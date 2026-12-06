import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LabPageClient } from "@/components/pages/LabPageClient";

export const metadata: Metadata = pageMeta("/chemistry/reaction-lab", "Reaction Lab", "Combine reagents, balance chemical equations automatically and explore reaction types with observations and safety notes.");

export default function ReactionLabPage() {
  return <LabPageClient />;
}
