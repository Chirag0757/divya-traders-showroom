"use client";

import React, { useState } from "react";
import type { Product } from "@/lib/types";
import { RoomVisualizer360 } from "./RoomVisualizer360";

interface SurfaceVisualizerClientProps {
  products: Product[];
  scene360Id: string;
  surfaceSlug?: string;
}

export function SurfaceVisualizerClient({
  products,
  scene360Id,
  surfaceSlug,
}: SurfaceVisualizerClientProps) {
  const visualizerTiles = products.filter((p) => p.show360View);
  const [selected, setSelected] = useState<Product | undefined>(visualizerTiles[0] || products[0]);

  if (!selected) return null;

  return (
    <RoomVisualizer360
      activeProduct={selected}
      availableProducts={visualizerTiles.length > 0 ? visualizerTiles : products}
      initialScene={scene360Id}
      onSelectProduct={setSelected}
    />
  );
}
