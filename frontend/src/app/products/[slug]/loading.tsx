import React from "react";
import { CenterTileLoader } from "@/components/CenterTileLoader";

export default function ProductDetailLoading() {
  return (
    <div className="relative min-h-[75vh] w-full flex items-center justify-center bg-stone-50">
      <CenterTileLoader label="Loading Tile Details..." />
    </div>
  );
}
