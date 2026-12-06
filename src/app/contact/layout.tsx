import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("/contact", "Contact", "Get in touch with Amirhossein Jahed about chemistry software, research collaboration or web projects.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
