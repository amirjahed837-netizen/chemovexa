import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("/about", "About", "Amirhossein Jahed, chemistry student at Shahid Madani University building computational tools for chemistry, research and AI.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
