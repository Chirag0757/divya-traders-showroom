import React from "react";
import type { Metadata } from "next";
import { fetchCatalogs, fetchCategories, fetchProducts } from "@/lib/server-api";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Product Catalog & Lookbook",
  description:
    "Explore Divya Traders tile designs by category with our interactive page-flipping notebook catalog and downloadable PDFs.",
};

export default async function ResourcesCatalogPage({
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
