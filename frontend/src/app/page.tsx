import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Footprints,
  Gem,
  Shield,
  Sparkles,
  Wrench,
  Compass,
  Briefcase,
  FileDown,
} from "lucide-react";
import {
  fetchAchievements,
  fetchActiveBanners,
  fetchCategories,
  fetchContentBlock,
  fetchDivisionsTree,
  fetchFeaturesPage,
  fetchPacardServicesCount,
  fetchProductsPage,
  fetchSurfacesPage,
} from "@/lib/server-api";
import { HeroCarousel } from "@/components/HeroCarousel";
import { AchievementCounters } from "@/components/AchievementCounters";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

function renderFeatureIcon(iconName: string) {
  const cls = "w-6 h-6 text-gold-600";
  switch (iconName) {
    case "droplets": return <Droplets className={cls} />;
    case "sparkles": return <Sparkles className={cls} />;
    case "footprints": return <Footprints className={cls} />;
    case "wrench": return <Wrench className={cls} />;
    case "gem": return <Gem className={cls} />;
    default: return <Shield className={cls} />;
  }
}

export default async function HomePage() {
  const [
    bannersRes,
    introRes,
    achievementsRes,
    featuresRes,
    surfacesRes,
    divisionsRes,
    categoriesRes,
    featuredProductsRes,
    servicesCountRes,
    pacardBannerRes,
    homeSectionsRes,
  ] = await Promise.allSettled([
    fetchActiveBanners(),
    fetchContentBlock("company-intro"),
    fetchAchievements(),
    fetchFeaturesPage(1, 6),
    fetchSurfacesPage(1, 10),
    fetchDivisionsTree(),
    fetchCategories(),
    fetchProductsPage({ featured: true, pageNumber: 1, pageSize: 8 }),
    fetchPacardServicesCount(),
    fetchContentBlock("home-pacard-banner"),
    fetchContentBlock("home-sections"),
  ]);

  const banners = bannersRes.status === "fulfilled" ? bannersRes.value : [];
  const companyIntro = introRes.status === "fulfilled" ? introRes.value : null;
  const achievements = achievementsRes.status === "fulfilled" ? achievementsRes.value : [];
  const features = featuresRes.status === "fulfilled" ? featuresRes.value.items : [];
  const surfaces = surfacesRes.status === "fulfilled" ? surfacesRes.value.items : [];
  const divisions = divisionsRes.status === "fulfilled" ? divisionsRes.value : [];
  const allCategories = categoriesRes.status === "fulfilled" ? categoriesRes.value : [];
  const featuredCategories = allCategories.filter((c) => c.isFeatured);
  const featuredProducts = featuredProductsRes.status === "fulfilled" ? featuredProductsRes.value.items : [];
  const servicesCount = servicesCountRes.status === "fulfilled" ? servicesCountRes.value : 0;
  const pacardBannerBlock = pacardBannerRes.status === "fulfilled" ? pacardBannerRes.value : null;
  const sectionsBlock = homeSectionsRes.status === "fulfilled" ? homeSectionsRes.value : null;

  const backendUnavailable =
    bannersRes.status === "rejected" &&
    categoriesRes.status === "rejected" &&
    surfacesRes.status === "rejected";

  if (backendUnavailable) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold text-navy-950">Divya Traders Digital Showroom</h1>
        <p className="text-slate-600">
          Connecting to showroom catalog API... Please ensure the .NET backend server is running on port 5150.
        </p>
      </div>
    );
  }

  let intro: {
    headline?: string;
    lead?: string;
    body?: string;
    highlights?: string[];
    primaryText?: string;
    primaryLink?: string;
    secondaryText?: string;
    secondaryLink?: string;
    images?: { url: string; alt?: string }[];
  } = {};
  if (companyIntro?.contentJson) {
    try {
      intro = JSON.parse(companyIntro.contentJson);
    } catch {
      intro = {};
    }
  }

  let pacardBanner: {
    description?: string;
    primaryText?: string;
    primaryLink?: string;
    secondaryText?: string;
    secondaryLink?: string;
  } = {};
  if (pacardBannerBlock?.contentJson) {
    try {
      pacardBanner = JSON.parse(pacardBannerBlock.contentJson);
    } catch {
      pacardBanner = {};
    }
  }

  let sections: {
    features?: { eyebrow?: string; heading?: string; ctaText?: string; ctaLink?: string };
    surfaces?: { eyebrow?: string; heading?: string; description?: string };
    collections?: { eyebrow?: string; heading?: string; ctaText?: string; ctaLink?: string; cardCtaText?: string };
    featuredProducts?: { eyebrow?: string; heading?: string; ctaText?: string; ctaLink?: string };
  } = {};
  if (sectionsBlock?.contentJson) {
    try {
      sections = JSON.parse(sectionsBlock.contentJson);
    } catch {
      sections = {};
    }
  }

  const introImages = Array.isArray(intro.images)
    ? intro.images.filter((img) => Boolean(img?.url))
    : [];
  const pacardDescription = pacardBanner.description
    ? pacardBanner.description.replace("{count}", String(servicesCount))
    : "";

  return (
    <div>
      {/* 4.1 Hero Image Carousel */}
      <HeroCarousel banners={banners} />

      {/* Our Business Divisions (Dynamic Multi-Vertical Showcase) */}
      {divisions.length > 0 && (
        <section className="py-10 sm:py-14 bg-[#f7f3ec] border-b border-stone-200/90">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7 sm:mb-9">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                  Multi-Sector Trading Partner
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-1.5">
                  Our Business Divisions
                </h2>
              </div>
              <Link
                href="/collections"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600 transition-colors"
              >
                Explore All Collections <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7">
              {divisions.map((div) => (
                <Link
                  key={div.id}
                  href={`/divisions/${div.slug}`}
                  className="group relative rounded-2xl overflow-hidden bg-navy-950 min-h-[260px] sm:min-h-[300px] border border-stone-200 shadow-md hover:shadow-xl transition-all flex flex-col justify-end p-6 sm:p-8"
                >
                  {div.imageUrl && (
                    <img
                      src={div.imageUrl}
                      alt={div.name}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 group-hover:opacity-65 transition-all duration-700"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/55 to-navy-950/20" />
                  <div className="relative text-white space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-gold-500 text-navy-950 text-[10px] font-bold uppercase tracking-wider">
                        {div.categoryCount} Categories
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 text-white text-[10px] font-semibold uppercase tracking-wider">
                        {div.productCount} {div.productTemplateType === "tile" ? "Designs" : "Products"}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold group-hover:text-gold-300 transition-colors">
                      {div.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-200 line-clamp-2 max-w-xl">
                      {div.tagline || div.description}
                    </p>
                    <span className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-300">
                      Explore {div.name}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4.2 Company Introduction */}
      {(companyIntro || introImages.length > 0) && (
        <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-stone-200/80 tile-surface-pattern">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                {companyIntro?.subtitle && (
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                    <span className="w-8 h-[2px] bg-gold-500" />
                    {companyIntro.subtitle}
                  </div>
                )}
                {(intro.headline || companyIntro?.title) && (
                  <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-navy-950 leading-tight">
                    {intro.headline || companyIntro?.title}
                  </h2>
                )}
                {intro.lead && (
                  <p className="text-lg text-navy-800 font-medium leading-relaxed">
                    {intro.lead}
                  </p>
                )}
                {intro.body && (
                  <p className="text-slate-600 leading-relaxed">
                    {intro.body}
                  </p>
                )}
                {Array.isArray(intro.highlights) && intro.highlights.length > 0 && (
                  <ul className="space-y-2.5 pt-2">
                    {intro.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2.5 text-sm text-navy-900 font-medium">
                        <CheckCircle2 className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {((intro.primaryText && intro.primaryLink) ||
                  (intro.secondaryText && intro.secondaryLink)) && (
                  <div className="pt-3 flex flex-wrap gap-3">
                    {intro.primaryText && intro.primaryLink && (
                      <Link
                        href={intro.primaryLink}
                        className="btn-showroom btn-showroom-gold inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors"
                      >
                        {intro.primaryText}
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                    {intro.secondaryText && intro.secondaryLink && (
                      <Link
                        href={intro.secondaryLink}
                        className="btn-showroom btn-showroom-outline inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-stone-300 bg-white text-navy-900 text-xs font-semibold uppercase tracking-wider shadow-2xs"
                      >
                        <FileDown className="w-4 h-4 text-gold-600" />
                        <span>{intro.secondaryText}</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>

              {introImages.length > 0 && (
                <div className="lg:col-span-6 grid grid-cols-2 gap-4">
                  {introImages.map((img, idx) => (
                    <div key={`${img.url}-${idx}`} className={`space-y-4 ${idx === 1 ? "pt-8" : ""}`}>
                      <div className="rounded-2xl overflow-hidden shadow-lg border border-stone-200 aspect-[4/5]">
                        <img
                          src={img.url}
                          alt={img.alt || companyIntro?.title || ""}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 4.3 Company Achievements */}
      {achievements.length > 0 && <AchievementCounters stats={achievements} />}

      {/* 4.4 Tile Features & Benefits */}
      {features.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-stone-50">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            {(sections.features?.eyebrow ||
              sections.features?.heading ||
              (sections.features?.ctaText && sections.features?.ctaLink)) && (
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-12">
                <div>
                  {sections.features?.eyebrow && (
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                      {sections.features.eyebrow}
                    </span>
                  )}
                  {sections.features?.heading && (
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
                      {sections.features.heading}
                    </h2>
                  )}
                </div>
                {sections.features?.ctaText && sections.features?.ctaLink && (
                  <Link
                    href={sections.features.ctaLink}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600 transition-colors"
                  >
                    {sections.features.ctaText}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
              {features.map((feat) => (
                <div
                  key={feat.id}
                  className="bg-white rounded-xl sm:rounded-2xl p-3.5 sm:p-7 border border-stone-200 shadow-xs hover:shadow-lg hover:border-gold-400/70 transition-all duration-300"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gold-100 border border-gold-400/35 flex items-center justify-center mb-3 sm:mb-5">
                    {renderFeatureIcon(feat.iconName)}
                  </div>
                  <h3 className="font-display text-[15px] sm:text-2xl font-semibold text-navy-950 leading-snug">{feat.title}</h3>
                  <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">{feat.description}</p>
                  {feat.technicalNote && (
                    <p className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 text-[9px] sm:text-[11px] font-mono uppercase tracking-wider text-navy-700 truncate sm:whitespace-normal">
                      {feat.technicalNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4.5 Surface Applications */}
      {surfaces.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-white border-y border-stone-200/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            {(sections.surfaces?.eyebrow || sections.surfaces?.heading || sections.surfaces?.description) && (
              <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-12">
                {sections.surfaces?.eyebrow && (
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                    {sections.surfaces.eyebrow}
                  </span>
                )}
                {sections.surfaces?.heading && (
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
                    {sections.surfaces.heading}
                  </h2>
                )}
                {sections.surfaces?.description && (
                  <p className="mt-3 text-slate-600 text-sm sm:text-base">
                    {sections.surfaces.description}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {surfaces.map((surface) => (
                <Link
                  key={surface.id}
                  href={`/surfaces/${surface.slug}`}
                  prefetch
                  className="group relative rounded-xl sm:rounded-2xl overflow-hidden aspect-[4/5] sm:aspect-[3/4] shadow-md border border-stone-200"
                >
                  <img
                    src={surface.imageUrl}
                    alt={`${surface.name} tile applications`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/92 via-navy-950/30 to-transparent" />
                  <div className="absolute top-2 right-2 sm:top-4 sm:right-4 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-navy-950/65 backdrop-blur-md text-white text-[9px] sm:text-[11px] font-semibold flex items-center gap-1 border border-white/20">
                    <Compass className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-gold-400" />
                    360°<span className="hidden sm:inline"> Scene</span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-6 text-white">
                    <h3 className="font-display text-lg sm:text-3xl font-semibold group-hover:text-gold-300 transition-colors leading-tight">
                      {surface.name}
                    </h3>
                    <p className="mt-1 sm:mt-1.5 text-[10px] sm:text-xs text-stone-200 leading-snug sm:leading-relaxed line-clamp-2">
                      {surface.tagline}
                    </p>
                    <span className="mt-2 sm:mt-4 inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-gold-300">
                      Explore <span className="hidden sm:inline">{surface.name}</span>
                      <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4.6 Featured Collections */}
      {featuredCategories.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-stone-50">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            {(sections.collections?.eyebrow ||
              sections.collections?.heading ||
              (sections.collections?.ctaText && sections.collections?.ctaLink)) && (
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-12">
                <div>
                  {sections.collections?.eyebrow && (
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                      {sections.collections.eyebrow}
                    </span>
                  )}
                  {sections.collections?.heading && (
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
                      {sections.collections.heading}
                    </h2>
                  )}
                </div>
                {sections.collections?.ctaText && sections.collections?.ctaLink && (
                  <Link
                    href={sections.collections.ctaLink}
                    className="btn-showroom btn-showroom-gold inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors self-start md:self-auto"
                  >
                    {sections.collections.ctaText}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7">
              {featuredCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/collections/${cat.slug}`}
                  prefetch
                  className="group bg-white rounded-xl sm:rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/70 transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-square sm:aspect-[16/10] overflow-hidden bg-stone-100">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-navy-950/90 text-gold-300 text-[9px] sm:text-[11px] font-semibold uppercase tracking-wider backdrop-blur-xs">
                      {cat.productCount} Designs
                    </div>
                  </div>
                  <div className="p-3 sm:p-6 flex-1 flex flex-col">
                    <h3 className="font-display text-[15px] sm:text-2xl font-semibold text-navy-950 group-hover:text-gold-600 transition-colors leading-snug line-clamp-2 sm:line-clamp-none">
                      {cat.name}
                    </h3>
                    <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed flex-1 line-clamp-2 sm:line-clamp-none">
                      {cat.description}
                    </p>
                    <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-4 border-t border-stone-100 flex items-center justify-between text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-navy-900 group-hover:text-gold-600">
                      <span>{sections.collections?.cardCtaText || "Explore"}</span>
                      <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products Showcase (4 records fetched directly from DB) */}
      {featuredProducts.length > 0 && (
        <section className="py-12 sm:py-16 lg:py-20 bg-white border-t border-stone-200/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            {(sections.featuredProducts?.eyebrow ||
              sections.featuredProducts?.heading ||
              (sections.featuredProducts?.ctaText && sections.featuredProducts?.ctaLink)) && (
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
                <div>
                  {sections.featuredProducts?.eyebrow && (
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                      {sections.featuredProducts.eyebrow}
                    </span>
                  )}
                  {sections.featuredProducts?.heading && (
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
                      {sections.featuredProducts.heading}
                    </h2>
                  )}
                </div>
                {sections.featuredProducts?.ctaText && sections.featuredProducts?.ctaLink && (
                  <Link
                    href={sections.featuredProducts.ctaLink}
                    className="text-sm font-semibold text-navy-900 hover:text-gold-600 inline-flex items-center gap-1"
                  >
                    {sections.featuredProducts.ctaText} <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PACARD Architectural & Trade Services Banner */}
      {pacardBannerBlock && (
        <section className="py-12 sm:py-16 lg:py-20 bg-stone-50 border-t border-stone-200/80">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 border border-gold-500/30 p-6 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8 shadow-lg">
              <div className="space-y-3 sm:space-y-4 max-w-2xl">
                {pacardBannerBlock.subtitle && (
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/15 border border-gold-400/40 text-gold-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest">
                    <Briefcase className="w-3.5 h-3.5" />
                    {pacardBannerBlock.subtitle}
                  </span>
                )}
                {pacardBannerBlock.title && (
                  <h2 className="font-display text-2xl sm:text-4xl font-semibold text-white">
                    {pacardBannerBlock.title}
                  </h2>
                )}
                {pacardDescription && (
                  <p className="text-stone-200/90 text-xs sm:text-base leading-relaxed">
                    {pacardDescription}
                  </p>
                )}
              </div>
              {((pacardBanner.primaryText && pacardBanner.primaryLink) ||
                (pacardBanner.secondaryText && pacardBanner.secondaryLink)) && (
                <div className="flex flex-wrap gap-2.5 sm:gap-3 shrink-0">
                  {pacardBanner.primaryText && pacardBanner.primaryLink && (
                    <Link
                      href={pacardBanner.primaryLink}
                      className="group btn-showroom btn-showroom-gold inline-flex items-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 rounded-lg font-semibold text-xs uppercase tracking-wider shadow-xs"
                    >
                      <span>{pacardBanner.primaryText}</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  )}
                  {pacardBanner.secondaryText && pacardBanner.secondaryLink && (
                    <Link
                      href={pacardBanner.secondaryLink}
                      className="btn-showroom btn-showroom-hero-outline inline-flex items-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 rounded-lg font-semibold text-xs uppercase tracking-wider"
                    >
                      <span>{pacardBanner.secondaryText}</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
