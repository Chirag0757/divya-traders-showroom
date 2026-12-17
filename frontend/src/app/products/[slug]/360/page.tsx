import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { fetchProductDetail } from "@/lib/server-api";
import { Product360PageClient } from "@/components/Product360PageClient";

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
      title: `360° Room View — ${data.product.name} (${data.product.productCode})`,
      description: `Preview ${data.product.name} inside an interactive 360° architectural room scene.`,
    };
  } catch {
    return { title: "360° Room Visualizer" };
  }
}

export default async function Product360Page({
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
    <Product360PageClient
      initialProduct={data.product}
      categoryTiles={data.categoryTiles}
      visualizerTiles={data.visualizerTiles}
    />
  );
}
