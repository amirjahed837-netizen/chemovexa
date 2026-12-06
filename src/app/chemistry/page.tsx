import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ChemistryHubClient } from "@/components/pages/ChemistryHubClient";

export const metadata: Metadata = pageMeta("/chemistry", "Chemistry Tools", "Interactive chemistry tools: calculator, 3D molecular explorer, reaction lab, mechanism library, periodic table and titration lab.");

export default function ChemistryPage() {
  return <ChemistryHubClient />;
}
