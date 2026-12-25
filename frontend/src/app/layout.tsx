import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NavigationProgress } from "@/components/NavigationProgress";
import { GlobalTooltip } from "@/components/GlobalTooltip";
import { fetchCategories, fetchContentBlock, fetchSurfacesPage } from "@/lib/server-api";
import type { Category, SiteContentBlock, SurfaceApplication } from "@/lib/types";

export const metadata: Metadata = {
  title: {
    default: "Divya Traders | Architectural Porcelain & Digital Tile Showroom",
    template: "%s | Divya Traders Showroom",
  },
  description:
    "Explore Divya Traders' curated marble-look, wood-look, stone-look, concrete-look, 3D architectural, and digital printed tile collections with interactive 360° room previews.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let categories: Category[] = [];
  let surfaces: SurfaceApplication[] = [];
  let contactBlock: SiteContentBlock | null = null;

  const [catResult, surfResult, contactResult] = await Promise.allSettled([
    fetchCategories(),
    fetchSurfacesPage(1, 10),
    fetchContentBlock("contact-info"),
  ]);

  if (catResult.status === "fulfilled") categories = catResult.value;
  if (surfResult.status === "fulfilled") surfaces = surfResult.value.items;
  if (contactResult.status === "fulfilled") contactBlock = contactResult.value;

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased selection:bg-gold-500/30 selection:text-navy-950">
        <NavigationProgress />
        <GlobalTooltip />
        <Navbar initialCategories={categories} />
        <main className="flex-1">{children}</main>
        <Footer categories={categories} surfaces={surfaces} contactBlock={contactBlock} />
      </body>
    </html>
  );
}
