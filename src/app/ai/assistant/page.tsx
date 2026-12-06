import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { AssistantPageClient } from "@/components/pages/AssistantPageClient";

export const metadata: Metadata = pageMeta("/ai/assistant", "AI Chemistry Assistant", "RAG-grounded AI chemistry assistant that answers from this site’s research notes, literature and tool documentation.");

export default function AssistantPage() {
  return <AssistantPageClient />;
}
