import type { MetadataRoute } from "next";
import { getEditions, getEntities } from "@/lib/awards";
import { sectionHref, sections, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url}${path}`;
  const editions = getEditions();
  return [
    { url: url("/"), priority: 1 },
    ...sections.map((s) => ({ url: url(sectionHref(s.key)), priority: 0.8 })),
    { url: url("/search"), priority: 0.5 },
    ...editions.flatMap((e) => [
      { url: url(e.href), priority: 0.9 },
      ...sections.map((s) => ({ url: url(sectionHref(s.key, e.year)), priority: 0.7 })),
      ...e.categories.map((c) => ({ url: url(c.href), priority: 0.7 })),
    ]),
    ...getEntities().map((e) => ({ url: url(e.href), priority: 0.6 })),
  ];
}
