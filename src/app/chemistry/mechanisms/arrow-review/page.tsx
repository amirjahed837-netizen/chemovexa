import type { Metadata } from "next";
import { ReferenceAnchoringReviewV5 } from "@/components/tools/mechanisms/DiagramPanel";

export const metadata: Metadata = {
  title: "Arrow Review",
  robots: { index: false, follow: false },
};

// Stage 2 review route. Existing mechanism pages remain on the legacy corpus fields.
export default function ArrowReviewPage() {
  return <ReferenceAnchoringReviewV5 />;
}
