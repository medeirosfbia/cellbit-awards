import type { MetadataRoute } from "next";
import { getEditions, getEntities } from "@/lib/awards";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  const staticRoutes = ["/", "/categories", "/results", "/stats", "/games", "/characters", "/editions", "/search"];
  const editions = getEditions();
  return [
    ...staticRoutes.map((p) => ({ url: url(p), priority: p === "/" ? 1 : 0.8 })),
    ...editions.filter((e) => !e.isLatest).map((e) => ({ url: url(e.href), priority: 0.7 })),
    ...editions.flatMap((e) => e.categories.map((c) => ({ url: url(c.href), priority: 0.7 }))),
    ...getEntities().map((e) => ({ url: url(e.href), priority: 0.6 })),
  ];
}
