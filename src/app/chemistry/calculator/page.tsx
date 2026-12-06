import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { CalculatorPageClient } from "@/components/pages/CalculatorPageClient";

export const metadata: Metadata = pageMeta("/chemistry/calculator", "Chemistry Calculator", "Free online chemistry calculator: molar mass, stoichiometry, solution dilutions, pH and unit conversions, instant in your browser.");

export default function CalculatorPage() {
  return <CalculatorPageClient />;
}
