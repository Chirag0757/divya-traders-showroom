"use client";

import React, { createContext, useContext } from "react";

export interface BrandingContextValue {
  companyName: string;
  logoUrl: string;
}

const BrandingContext = createContext<BrandingContextValue>({
  companyName: "Divya Traders",
  logoUrl: "",
});

interface BrandingProviderProps {
  companyName: string;
  logoUrl: string;
  children: React.ReactNode;
}

export function BrandingProvider({
  companyName,
  logoUrl,
  children,
}: BrandingProviderProps) {
  return (
    <BrandingContext.Provider
      value={{
        companyName: companyName.trim() || "Divya Traders",
        logoUrl: logoUrl.trim(),
      }}
    >
      {children}
    </BrandingContext.Provider>
  );
}

export function useBranding(): BrandingContextValue {
  return useContext(BrandingContext);
}
