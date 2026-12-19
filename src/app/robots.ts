import type { MetadataRoute } from "next";
import { buildAbsoluteUrl } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/bag"],
      },
    ],
    sitemap: buildAbsoluteUrl("/sitemap.xml"),
  };
}
