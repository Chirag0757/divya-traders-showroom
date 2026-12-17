import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { fetchProductDetail } from "@/lib/server-api";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await fetchProductDetail(slug);
    return {
      title: `${data.product.name} (${data.product.productCode})`,
      description: data.product.shortDescription,
    };
  } catch {
    return { title: "Tile Product" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data;
  try {
    data = await fetchProductDetail(slug);
  } catch {
    notFound();
  }

  return (
    <ProductDetailClient
      initialProduct={data.product}
      categoryTiles={data.categoryTiles}
      visualizerTiles={data.visualizerTiles}
    />
  );
}
