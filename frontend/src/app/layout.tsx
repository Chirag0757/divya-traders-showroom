import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NavigationProgress } from "@/components/NavigationProgress";
import { fetchCategories } from "@/lib/server-api";
import type { Category } from "@/lib/types";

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
  try {
    categories = await fetchCategories();
  } catch {
    categories = [];
  }

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased selection:bg-gold-500/30 selection:text-navy-950">
        <NavigationProgress />
        <Navbar initialCategories={categories} />
        <main className="flex-1">{children}</main>
        <Footer categories={categories} />
      </body>
    </html>
  );
}
