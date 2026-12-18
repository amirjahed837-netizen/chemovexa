import type { Metadata } from "next";
import { profile } from "@/config/profile";
import ChemovexaHero from "@/components/ChemovexaHero";
import { DomainsGrid } from "@/components/home/DomainsGrid";
import { FeaturedTools } from "@/components/home/FeaturedTools";
import { ScienceMeetsCode } from "@/components/home/ScienceMeetsCode";
import { CTABanner } from "@/components/home/CTABanner";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://chemovexa.vercel.app";

const homeTitle = "CHEMOVEXA — Interactive Chemistry Tools: Calculator, 3D Molecules, Periodic Table";
const homeDescription =
  "Free interactive chemistry tools: molar mass & stoichiometry calculator, 3D molecular explorer, reaction lab, organic mechanism library and quiz, periodic table and titration simulator.";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: { title: homeTitle, description: homeDescription, url: siteUrl },
  twitter: { title: homeTitle, description: homeDescription },
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: siteUrl,
  jobTitle: profile.role,
  email: profile.email,
  sameAs: [profile.github, profile.linkedin].filter(Boolean),
  knowsAbout: profile.focusAreas,
  description: profile.tagline,
};

const websiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "CHEMOVEXA",
  url: siteUrl,
  description: profile.tagline,
  inLanguage: "en",
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
      />
      <ChemovexaHero labHref="/chemistry/molecular-explorer" atlasHref="/chemistry/mechanisms" />
      <DomainsGrid />
      <FeaturedTools />
      <ScienceMeetsCode />
      <CTABanner />
    </>
  );
}