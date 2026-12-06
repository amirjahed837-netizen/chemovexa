import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("/programming/github", "GitHub Activity", "Live GitHub profile, repositories and recent open-source activity of Amirhossein Jahed.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
