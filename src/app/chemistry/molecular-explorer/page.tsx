import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ExplorerPageClient } from "@/components/pages/ExplorerPageClient";

export const metadata: Metadata = pageMeta("/chemistry/molecular-explorer", "3D Molecular Explorer", "Interactive 3D molecular structures: rotate, zoom and inspect real molecular geometries right in your browser.");

export default function MolecularExplorerPage() {
  return <ExplorerPageClient />;
}
