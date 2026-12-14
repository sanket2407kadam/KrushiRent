import type { MetadataRoute } from "next";
import { equipmentCategories } from "@/lib/equipment-categories";
import { siteUrl } from "@/lib/seo";

const publicPaths = [
  "/",
  "/about",
  "/contact",
  "/equipment",
  "/how-it-works",
];

export const dynamic = "force-dynamic";

type ListingSitemapResponse = {
  results: { slug: string; updated_at?: string }[];
  next: string | null;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = publicPaths.map((path) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: "monthly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));
  const categories = equipmentCategories.map((category) => ({
    url: new URL(`/equipment/categories/${category.slug}`, siteUrl).toString(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";
  const listings: MetadataRoute.Sitemap = [];
  for (let page = 1; page <= 2100; page += 1) {
    const response = await fetch(`${apiBase}/equipment/?page=${page}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`Could not load equipment sitemap inventory (${response.status}).`);
    }
    const data = (await response.json()) as ListingSitemapResponse;
    listings.push(
      ...data.results.map((listing) => ({
        url: new URL(`/equipment/${listing.slug}`, siteUrl).toString(),
        lastModified: listing.updated_at ? new Date(listing.updated_at) : undefined,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    );
    if (!data.next) break;
    if (page === 2100) throw new Error("Equipment sitemap exceeds the supported listing count.");
  }

  return [...pages, ...categories, ...listings];
}
