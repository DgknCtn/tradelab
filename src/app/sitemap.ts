import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/deploy-env";
import { LEGAL_DOCS } from "@/content/legal";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  return [
    { url: `${base}/`, priority: 1 },
    { url: `${base}/mentorluk`, priority: 0.8 },
    ...LEGAL_DOCS.map((d) => ({ url: `${base}/yasal/${d.slug}`, priority: 0.2 })),
  ];
}
