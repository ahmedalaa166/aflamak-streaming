import type { MetadataRoute } from "next";
import { db } from "@/lib/database/repository";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const movies = db.listMoviesPaginated(1, 200, false).items;
  const series = db.listSeries(false);
  const categories = db.listCategories(true);

  return [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${base}/search`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/live`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9 },
    ...categories.map((c) => ({
      url: `${base}/category/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...movies.map((m) => ({
      url: `${base}/movie/${m.slug}`,
      lastModified: new Date(m.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...series.map((s) => ({
      url: `${base}/series/${s.slug}`,
      lastModified: new Date(s.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
