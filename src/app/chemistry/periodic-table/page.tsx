import type { Metadata } from "next";
import { PeriodicTableApp } from "@/components/tools/periodic/PeriodicTableApp";

export const metadata: Metadata = {
  title: "Interactive Periodic Table",
  description:
    "All 118 elements with real PubChem data — colour by electronegativity, radius, ionization energy or density, watch phases change with temperature, and open a full card for every element.",
};

export default function PeriodicTablePage() {
  return <PeriodicTableApp />;
}
