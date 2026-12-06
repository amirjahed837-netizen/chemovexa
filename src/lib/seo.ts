import type { Metadata } from "next";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://chemovexa.vercel.app";

const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630 };

/**
 * Per-page metadata: own canonical URL, Open Graph and Twitter tags.
 * `title` is the bare page title; the root layout template adds " · <name>".
 */
export function pageMeta(path: string, title: string, description: string, extra: Metadata = {}): Metadata {
  const url = path === "/" ? "/" : path.replace(/\/$/, "");
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: "CHEMOVEXA",
      title: `${title} · CHEMOVEXA`,
      description,
      images: [{ ...OG_IMAGE, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · CHEMOVEXA`,
      description,
      images: [OG_IMAGE.url],
    },
    ...extra,
  };
}
