import React from "react";
import { CenterTileLoader } from "@/components/CenterTileLoader";

export default function Loading() {
  return (
    <div className="min-h-[75vh] w-full flex items-center justify-center bg-transparent">
      <CenterTileLoader label="Loading Showroom..." />
    </div>
  );
}
