import React from "react";
import type { Metadata } from "next";
import { fetchCatalogs, fetchCategories, fetchProducts } from "@/lib/server-api";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Tile Catalog",
  description:
    "Browse Divya Traders' architectural tile collections by category inside an interactive page-turning notebook catalog.",
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [categories, products, catalogs] = await Promise.all([
    fetchCategories().catch(() => []),
    fetchProducts().catch(() => []),
    fetchCatalogs().catch(() => []),
  ]);

  return (
    <CatalogExplorer
      categories={categories}
      products={products}
      catalogs={catalogs}
      initialCategorySlug={category || "all"}
    />
  );
}
