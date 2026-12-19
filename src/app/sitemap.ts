import type { MetadataRoute } from "next";
import { buildAbsoluteUrl } from "@/data/site";
import { getAllProducts } from "@/lib/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const products = getAllProducts();
  const latestProductDate = products.reduce<Date>(
    (latest, product) => {
      const parsed = new Date(product.createdAt);
      return parsed > latest ? parsed : latest;
    },
    new Date("2026-11-01"),
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: buildAbsoluteUrl("/"),
      lastModified: latestProductDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: buildAbsoluteUrl("/shop"),
      lastModified: latestProductDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: buildAbsoluteUrl("/collections"),
      lastModified: latestProductDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: buildAbsoluteUrl("/our-story"),
      lastModified: latestProductDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: buildAbsoluteUrl("/contact"),
      lastModified: latestProductDate,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: buildAbsoluteUrl(`/shop/${product.slug}`),
    lastModified: new Date(product.createdAt),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...productRoutes];
}
