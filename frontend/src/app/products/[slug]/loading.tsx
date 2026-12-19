import React from "react";
import { CenterTileLoader } from "@/components/CenterTileLoader";

export default function ProductDetailLoading() {
  return (
    <div className="relative min-h-[75vh] w-full">
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-navy-950/35 backdrop-blur-sm pointer-events-none">
        <CenterTileLoader label="Loading Tile Details..." />
      </div>
    </div>
  );
}
