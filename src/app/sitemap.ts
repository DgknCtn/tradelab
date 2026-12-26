import type { MetadataRoute } from "next";
import { LEGAL_DOCS } from "@/content/legal";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/mentorluk`, priority: 0.8 },
    ...LEGAL_DOCS.map((d) => ({ url: `${base}/yasal/${d.slug}`, priority: 0.2 })),
  ];
}
