import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ElectrochemClient } from "@/components/tools/electrochem/ElectrochemClient";

export const metadata: Metadata = pageMeta("/chemistry/titration", "Titration & Electrochemistry Lab", "Simulate acid-base and redox titration curves with derivative and Gran analysis, indicators, potentiometry and cyclic voltammetry.");

export default function TitrationPage() {
  return <ElectrochemClient />;
}
