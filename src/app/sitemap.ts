import type { MetadataRoute } from "next";
import { CONCERNS } from "@/lib/catalog";
import { listProducts } from "@/server/data";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://seravialifesciences.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/shop",
    "/bundles",
    "/routine",
    "/ingredients",
    "/about",
    "/why-seravia",
    "/guide",
    "/contact",
    "/track-order",
    "/shipping",
    "/returns",
    "/privacy",
    "/terms",
    "/faq",
    "/disclaimer",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const concernRoutes = CONCERNS.map((concern) => ({
    url: `${baseUrl}/concern/${concern.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const products = await listProducts();
  const productRoutes = products.map((product) => ({
      url: `${baseUrl}/shop/${product.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));

  return [...staticRoutes, ...concernRoutes, ...productRoutes];
}
