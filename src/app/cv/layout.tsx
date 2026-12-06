import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta("/cv", "CV", "Curriculum vitae of Amirhossein Jahed: education in chemistry, projects, skills and experience in scientific programming.");

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
