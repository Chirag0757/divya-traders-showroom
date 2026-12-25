import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { NavigationProgress } from "@/components/NavigationProgress";
import { GlobalTooltip } from "@/components/GlobalTooltip";
import { BrandingProvider } from "@/components/BrandingContext";
import { fetchCategories, fetchContentBlock, fetchSurfacesPage } from "@/lib/server-api";
import type {
  Category,
  SiteContentBlock,
  SiteNavigationConfig,
  SurfaceApplication,
} from "@/lib/types";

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
  let navBlock: SiteContentBlock | null = null;

  const [catResult, surfResult, contactResult, navResult] = await Promise.allSettled([
    fetchCategories(),
    fetchSurfacesPage(1, 10),
    fetchContentBlock("contact-info"),
    fetchContentBlock("site-navigation"),
  ]);

  if (catResult.status === "fulfilled") categories = catResult.value;
  if (surfResult.status === "fulfilled") surfaces = surfResult.value.items;
  if (contactResult.status === "fulfilled") contactBlock = contactResult.value;
  if (navResult.status === "fulfilled") navBlock = navResult.value;

  let navConfig: SiteNavigationConfig | null = null;
  if (navBlock?.contentJson) {
    try {
      const parsed = JSON.parse(navBlock.contentJson) as Partial<SiteNavigationConfig>;
      navConfig = {
        companyName: typeof parsed.companyName === "string" ? parsed.companyName : "Divya Traders",
        logoUrl: typeof parsed.logoUrl === "string" ? parsed.logoUrl : "",
        utilityTagline: typeof parsed.utilityTagline === "string" ? parsed.utilityTagline : "",
        utilityLinks: Array.isArray(parsed.utilityLinks) ? parsed.utilityLinks : [],
        searchPlaceholder:
          typeof parsed.searchPlaceholder === "string" ? parsed.searchPlaceholder : "",
        menuItems: Array.isArray(parsed.menuItems) ? parsed.menuItems : [],
      };
    } catch {
      navConfig = null;
    }
  }

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col antialiased selection:bg-gold-500/30 selection:text-navy-950">
        <BrandingProvider
          companyName={navConfig?.companyName ?? "Divya Traders"}
          logoUrl={navConfig?.logoUrl ?? ""}
        >
          <NavigationProgress />
          <GlobalTooltip />
          <Navbar initialCategories={categories} navConfig={navConfig} />
          <main className="flex-1">{children}</main>
          <Footer categories={categories} surfaces={surfaces} contactBlock={contactBlock} />
        </BrandingProvider>
      </body>
    </html>
  );
}
