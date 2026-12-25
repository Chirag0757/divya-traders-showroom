import React from "react";
import type { Metadata } from "next";
import { fetchCatalogs, fetchCategories, fetchContentBlock, fetchProductsPage } from "@/lib/server-api";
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
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const { category, page } = await searchParams;
  const initialCategorySlug = category || "all";
  const initialPageNum = Math.max(1, Number.parseInt(page || "1", 10) || 1);

  const [categories, initialPage, catalogs, headerBlock] = await Promise.all([
    fetchCategories().catch(() => []),
    fetchProductsPage({
      pageNumber: initialPageNum,
      pageSize: 15,
      categorySlug: initialCategorySlug,
      sortBy: "Id",
      sortDirection: "ASC",
    }).catch(() => ({
      items: [],
      pageNumber: 1,
      pageSize: 15,
      totalRecords: 0,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
    })),
    fetchCatalogs().catch(() => []),
    fetchContentBlock("catalog-page").catch(() => null),
  ]);

  return (
    <CatalogExplorer
      categories={categories}
      initialPage={initialPage}
      catalogs={catalogs}
      initialCategorySlug={initialCategorySlug}
      headerBlock={headerBlock}
    />
  );
}
