import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://modarc.example/sitemap.xml",
    host: "https://modarc.example",
  };
}
