import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("/programming/projects", "Projects", "Software projects at the intersection of chemistry and code: interactive lab tools, 3D visualisation and AI.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
