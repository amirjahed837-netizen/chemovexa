import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("/research/literature", "Chemistry Literature", "Curated chemistry textbooks and references with ratings and reading notes, from organic to physical chemistry.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
