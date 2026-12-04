import type { MetadataRoute } from "next";
import { PUBLIC_PAGES } from "@/lib/public-pages";
import { LAST_UPDATE, SITE_URL } from "@/lib/site";

// Only the pages meant for search engines: the application, the sign-in pages and the mockups stay out.
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((page) => ({
    url: `${SITE_URL}${page.path === "/" ? "" : page.path}`,
    lastModified: LAST_UPDATE,
    changeFrequency: page.path === "/" ? "weekly" : "monthly",
    priority: page.priority,
  }));
}
