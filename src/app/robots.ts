import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/deploy-env";

export default function robots(): MetadataRoute.Robots {
  const base = appUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/checkout/", "/hesabim", "/kurs"],
    },
    sitemap: `${base}/sitemap.xml`,
  };
}
