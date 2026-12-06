import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { QuantumLab } from "@/components/tools/quantum/QuantumLab";

export const metadata: Metadata = pageMeta("/chemistry/periodic-table", "3D Quantum Periodic Table", "All 118 elements in 3D with s, p, d and f orbitals, interactive molecules and NIST spectral fingerprints.");

export default function PeriodicTablePage() {
  return <QuantumLab />;
}
