import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { QuizPageClient } from "@/components/tools/mechanisms/QuizPageClient";

export const metadata: Metadata = pageMeta("/chemistry/mechanisms/quiz", "Organic Mechanism Quiz", "Test your organic chemistry with a generated quiz over every mechanism in the library, bilingual, with saved high scores.");

export default function MechanismQuizPage() {
  return <QuizPageClient />;
}
