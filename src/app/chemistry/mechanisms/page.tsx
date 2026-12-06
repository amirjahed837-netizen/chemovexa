import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { MechanismClient } from "@/components/tools/mechanisms/MechanismClient";

export const metadata: Metadata = pageMeta("/chemistry/mechanisms", "Organic Mechanism Library", "Step-by-step organic chemistry mechanisms with curved arrows, in English and Persian, grounded in McMurry 11e.");

export default function MechanismsPage() {
  return <MechanismClient />;
}
