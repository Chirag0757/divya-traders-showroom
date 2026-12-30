import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NavigationProgress } from "@/components/NavigationProgress";
import { GlobalTooltip } from "@/components/GlobalTooltip";
import {
  fetchCategories,
  fetchContentBlock,
  fetchDivisionsTree,
  fetchSurfacesPage,
} from "@/lib/server-api";
import type {
  BusinessDivisionTree,
  Category,
  SiteContentBlock,
  SurfaceApplication,
} from "@/lib/types";

export const metadata: Metadata = {
  title: {
    default: "Divya Traders | Architectural Surfaces & Power Solutions",
    template: "%s | Divya Traders",
  },
  description:
    "Explore Divya Traders' multi-sector trading catalog spanning architectural porcelain tiles with 360° room previews and Pacard Power & Energy Solutions (BESS, EV chargers, UPS, stabilizers, industrial batteries, and turnkey EPC).",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let divisions: BusinessDivisionTree[] = [];
  let categories: Category[] = [];
  let surfaces: SurfaceApplication[] = [];
  let contactBlock: SiteContentBlock | null = null;

  const [divResult, catResult, surfResult, contactResult] = await Promise.allSettled([
    fetchDivisionsTree(),
    fetchCategories(),
    fetchSurfacesPage(1, 10),
    fetchContentBlock("contact-info"),
  ]);

  if (divResult.status === "fulfilled") divisions = divResult.value;
  if (catResult.status === "fulfilled") categories = catResult.value;
  if (surfResult.status === "fulfilled") surfaces = surfResult.value.items;
  if (contactResult.status === "fulfilled") contactBlock = contactResult.value;

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,300..800;1,300..800&family=Inter:ital,opsz,wght@0,14..32,300..800;1,14..32,300..800&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased selection:bg-gold-500/30 selection:text-navy-950">
        <NavigationProgress />
        <GlobalTooltip />
        <Navbar initialDivisions={divisions} initialCategories={categories} />
        <main className="flex-1">{children}</main>
        <Footer
          divisions={divisions}
          categories={categories}
          surfaces={surfaces}
          contactBlock={contactBlock}
        />
      </body>
    </html>
  );
}
