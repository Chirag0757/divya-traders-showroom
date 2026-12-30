"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Menu,
  Search,
  Sparkles,
  X,
  ArrowRight,
  Layers,
  Briefcase,
  Zap,
} from "lucide-react";
import type { BusinessDivisionTree, Category, SearchResultItem } from "@/lib/types";
import { searchShowroom } from "@/lib/api";

interface NavbarProps {
  initialDivisions?: BusinessDivisionTree[];
  initialCategories?: Category[];
}

function renderDivisionIcon(iconName?: string, cls = "w-4 h-4") {
  switch ((iconName || "").toLowerCase()) {
    case "zap":
      return <Zap className={cls} />;
    case "briefcase":
      return <Briefcase className={cls} />;
    default:
      return <Layers className={cls} />;
  }
}

export function Navbar({ initialDivisions = [], initialCategories = [] }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [divisions, setDivisions] = useState<BusinessDivisionTree[]>(initialDivisions);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [activeDivisionId, setActiveDivisionId] = useState<number | null>(
    initialDivisions[0]?.id ?? null
  );

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = useState(false);
  const [mobileExpandedDivId, setMobileExpandedDivId] = useState<number | null>(
    initialDivisions[0]?.id ?? null
  );
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);

  // Unified search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const solutionsRef = useRef<HTMLDivElement>(null);
  const resourcesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialDivisions.length > 0) {
      setDivisions(initialDivisions);
      if (activeDivisionId === null) {
        setActiveDivisionId(initialDivisions[0].id);
        setMobileExpandedDivId(initialDivisions[0].id);
      }
      return;
    }
    fetch("/api/divisions/tree")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const items = res?.data;
        if (Array.isArray(items) && items.length > 0) {
          setDivisions(items);
          setActiveDivisionId(items[0].id);
          setMobileExpandedDivId(items[0].id);
        }
      })
      .catch(() => {});
  }, [initialDivisions, activeDivisionId]);

  useEffect(() => {
    if (initialCategories.length > 0) return;
    fetch("/api/categories?pageNumber=1&pageSize=100&isActive=true&sortBy=DisplayOrder&sortDirection=ASC")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const items = res?.data?.items;
        if (Array.isArray(items)) setCategories(items);
      })
      .catch(() => {});
  }, [initialCategories.length]);

  useEffect(() => {
    setMobileOpen(false);
    setMobileSearchOpen(false);
    setCollectionsOpen(false);
    setSolutionsOpen(false);
    setResourcesOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (solutionsRef.current && !solutionsRef.current.contains(e.target as Node)) {
        setSolutionsOpen(false);
      }
      if (resourcesRef.current && !resourcesRef.current.contains(e.target as Node)) {
        setResourcesOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSolutionsOpen(false);
        setResourcesOpen(false);
        setCollectionsOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchShowroom(q);
        setSearchResults(res.results);
        setSearchOpen(true);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const activeDivision =
    divisions.find((d) => d.id === activeDivisionId) ?? divisions[0] ?? null;

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/90 glass-nav shadow-[0_2px_16px_-6px_rgba(10,35,62,0.1)]">
      {/* Top multi-sector utility strip */}
      <div className="bg-navy-950 text-stone-200 text-xs py-1.5 px-4 hidden md:block border-b border-gold-500/30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="tracking-wide flex items-center gap-2 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 text-gold-400 shrink-0" />
            <span>Divya Traders — Multi-Sector Architectural Surfaces &amp; Power Solutions</span>
          </p>
          <div className="flex items-center gap-5 shrink-0">
            <Link href="/catalog" className="text-gold-400 hover:text-gold-300 transition-colors font-semibold whitespace-nowrap">
              Digital Catalogs
            </Link>
            <Link href="/contact" className="hover:text-gold-300 transition-colors whitespace-nowrap">
              Request Quote
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle gold signature line on mobile */}
      <div className="h-[2.5px] bg-gradient-to-r from-navy-900 via-gold-500 to-navy-900 md:hidden" />

      <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 xl:px-8">
        <div className="flex items-center justify-between h-16 lg:h-[74px] gap-2 lg:gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center shrink-0 group overflow-hidden rounded-sm">
            <img
              src="/images/divya-traders-logo.png"
              alt="Divya Traders"
              className="h-10 sm:h-11 lg:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Desktop Navigation — clean 6-link multi-vertical layout */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-[13.5px] xl:text-[14.5px] font-medium text-navy-950 min-w-0">
            <Link
              href="/"
              className={`whitespace-nowrap shrink-0 px-2.5 xl:px-3 py-2 rounded-md transition-colors ${
                pathname === "/"
                  ? "text-gold-600 font-semibold bg-gold-50"
                  : "hover:text-navy-900 hover:bg-navy-50/70"
              }`}
            >
              Home
            </Link>

            {/* Collections Dynamic 2-Column Mega-Menu (Divisions -> Categories) */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setCollectionsOpen(true)}
              onMouseLeave={() => setCollectionsOpen(false)}
            >
              <Link
                href="/collections"
                className={`whitespace-nowrap inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-md transition-colors ${
                  pathname?.startsWith("/collections") || pathname?.startsWith("/divisions")
                    ? "text-gold-600 font-semibold bg-gold-50"
                    : "hover:text-navy-900 hover:bg-navy-50/70"
                }`}
              >
                <span>Collections</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${collectionsOpen ? "rotate-180" : ""}`} />
              </Link>

              {collectionsOpen && (
                <div className="absolute left-0 top-full pt-2 w-[40rem] xl:w-[44rem] z-50">
                  <div className="bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden">
                    {divisions.length > 0 ? (
                      <div className="grid grid-cols-12">
                        {/* Left Column: Business Divisions */}
                        <div className="col-span-5 bg-[#f7f3ec] border-r border-stone-200 p-3 space-y-1.5">
                          <div className="px-2.5 py-1.5 text-[10px] uppercase tracking-[0.18em] font-bold text-slate-500">
                            Business Divisions
                          </div>
                          {divisions.map((div) => {
                            const isSelected = activeDivision?.id === div.id;
                            return (
                              <Link
                                key={div.id}
                                href={`/divisions/${div.slug}`}
                                onMouseEnter={() => setActiveDivisionId(div.id)}
                                className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-all ${
                                  isSelected
                                    ? "bg-white border-gold-400/80 shadow-xs text-navy-950"
                                    : "border-transparent text-slate-700 hover:bg-white/70"
                                }`}
                              >
                                <span
                                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                                    isSelected
                                      ? "bg-navy-900 text-gold-400"
                                      : "bg-stone-200/80 text-navy-900"
                                  }`}
                                >
                                  {renderDivisionIcon(div.iconName, "w-4 h-4")}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold leading-snug">{div.name}</p>
                                  <p className="text-[11px] text-slate-500 mt-0.5">
                                    {div.categoryCount} categories · {div.productCount} products
                                  </p>
                                </div>
                                <ChevronRight className={`w-4 h-4 shrink-0 mt-1.5 ${isSelected ? "text-gold-600" : "text-slate-400"}`} />
                              </Link>
                            );
                          })}
                        </div>

                        {/* Right Column: Categories inside active Division */}
                        <div className="col-span-7 p-3.5 flex flex-col">
                          <div className="px-2 pb-2 mb-2 border-b border-stone-100 flex items-center justify-between gap-2">
                            <span className="text-[11px] uppercase tracking-widest font-bold text-navy-900 flex items-center gap-2 truncate">
                              <span className="w-1.5 h-1.5 rounded-full bg-gold-500 shrink-0" />
                              {activeDivision?.name}
                            </span>
                            {activeDivision && (
                              <Link
                                href={`/divisions/${activeDivision.slug}`}
                                className="text-[11px] font-semibold text-gold-600 hover:text-navy-950 whitespace-nowrap"
                              >
                                View All →
                              </Link>
                            )}
                          </div>
                          <div className="max-h-[20rem] overflow-y-auto collections-scroll pr-1.5 space-y-1 flex-1">
                            {(activeDivision?.categories ?? []).map((cat) => (
                              <Link
                                key={cat.id}
                                href={`/collections/${cat.slug}`}
                                prefetch
                                className="flex items-center gap-3 px-2.5 py-2 rounded-lg border border-transparent hover:border-gold-300/70 hover:bg-gold-50/50 transition-colors group"
                              >
                                <img
                                  src={cat.imageUrl}
                                  alt={cat.name}
                                  onError={(e) => {
                                    e.currentTarget.style.visibility = "hidden";
                                  }}
                                  className="w-10 h-10 rounded-md object-cover border border-stone-200 shrink-0 bg-stone-100"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-navy-900 group-hover:text-gold-700 truncate">
                                    {cat.name}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {cat.productCount} {activeDivision?.productTemplateType === "tile" ? "designs" : "products"}
                                  </p>
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all" />
                              </Link>
                            ))}
                            {(activeDivision?.categories ?? []).length === 0 && (
                              <p className="px-3 py-6 text-xs text-slate-500 text-center">
                                No active categories added in this division yet.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 space-y-1 max-h-[20rem] overflow-y-auto">
                        {categories.map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/collections/${cat.slug}`}
                            className="flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-gold-50/60"
                          >
                            <span className="text-sm font-semibold text-navy-900">{cat.name}</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    <div className="bg-stone-50 border-t border-stone-200 p-2.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500 px-2">
                        Explore our complete multi-division catalog
                      </span>
                      <Link
                        href="/collections"
                        className="btn-showroom btn-showroom-gold inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold tracking-wider uppercase rounded-lg"
                      >
                        <span>All Collections</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Solutions Dropdown */}
            <div
              ref={solutionsRef}
              className="relative shrink-0"
              onMouseEnter={() => setSolutionsOpen(true)}
              onMouseLeave={() => setSolutionsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setSolutionsOpen((prev) => !prev)}
                aria-expanded={solutionsOpen}
                aria-haspopup="menu"
                className={`whitespace-nowrap inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-md transition-colors ${
                  pathname?.startsWith("/surfaces") || pathname === "/features" || pathname === "/services"
                    ? "text-gold-600 font-semibold bg-gold-50"
                    : "hover:text-navy-900 hover:bg-navy-50/70"
                }`}
              >
                <span>Solutions</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${solutionsOpen ? "rotate-180" : ""}`} />
              </button>

              {solutionsOpen && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div className="bg-white rounded-xl shadow-2xl border border-stone-200 p-2 space-y-1">
                    <Link
                      href="/surfaces"
                      className="block px-3.5 py-2.5 rounded-lg hover:bg-gold-50 transition-colors"
                    >
                      <p className="text-sm font-semibold text-navy-900">Surface Applications &amp; 360°</p>
                      <p className="text-xs text-slate-500">Floor, wall, garden &amp; terrace visualizer</p>
                    </Link>
                    <Link
                      href="/features"
                      className="block px-3.5 py-2.5 rounded-lg hover:bg-gold-50 transition-colors"
                    >
                      <p className="text-sm font-semibold text-navy-900">Tile Engineering Features</p>
                      <p className="text-xs text-slate-500">Porcelain technical performance standards</p>
                    </Link>
                    <Link
                      href="/services"
                      className="block px-3.5 py-2.5 rounded-lg hover:bg-gold-50 transition-colors border-t border-stone-100 mt-1 pt-2.5"
                    >
                      <p className="text-sm font-semibold text-navy-900">PACARD Services &amp; AMC</p>
                      <p className="text-xs text-slate-500">Advisory, turnkey EPC &amp; maintenance</p>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Resources Dropdown */}
            <div
              ref={resourcesRef}
              className="relative shrink-0"
              onMouseEnter={() => setResourcesOpen(true)}
              onMouseLeave={() => setResourcesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setResourcesOpen((prev) => !prev)}
                aria-expanded={resourcesOpen}
                aria-haspopup="menu"
                className={`whitespace-nowrap inline-flex items-center gap-1 px-2.5 xl:px-3 py-2 rounded-md transition-colors ${
                  pathname?.startsWith("/resources") || pathname === "/catalog"
                    ? "text-gold-600 font-semibold bg-gold-50"
                    : "hover:text-navy-900 hover:bg-navy-50/70"
                }`}
              >
                <span>Resources</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${resourcesOpen ? "rotate-180" : ""}`} />
              </button>

              {resourcesOpen && (
                <div className="absolute left-0 top-full pt-2 w-64 z-50">
                  <div className="bg-white rounded-xl shadow-2xl border border-stone-200 p-2 space-y-1">
                    <Link
                      href="/catalog"
                      className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-navy-900 hover:bg-gold-50 hover:text-gold-700 transition-colors"
                    >
                      Digital Catalogs &amp; Brochures
                    </Link>
                    <Link
                      href="/resources/warranty"
                      className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-navy-900 hover:bg-gold-50 hover:text-gold-700 transition-colors"
                    >
                      Warranty &amp; Assurance
                    </Link>
                    <Link
                      href="/resources/installation-guide"
                      className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-navy-900 hover:bg-gold-50 hover:text-gold-700 transition-colors"
                    >
                      Installation Guide
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              className={`whitespace-nowrap shrink-0 px-2.5 xl:px-3 py-2 rounded-md transition-colors ${
                pathname === "/about"
                  ? "text-gold-600 font-semibold bg-gold-50"
                  : "hover:text-navy-900 hover:bg-navy-50/70"
              }`}
            >
              About Us
            </Link>
            <Link
              href="/contact"
              className={`whitespace-nowrap shrink-0 px-2.5 xl:px-3 py-2 rounded-md transition-colors ${
                pathname === "/contact"
                  ? "text-gold-600 font-semibold bg-gold-50"
                  : "hover:text-navy-900 hover:bg-navy-50/70"
              }`}
            >
              Contact Us
            </Link>
          </nav>

          {/* Unified Search Box + Mobile Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div ref={searchBoxRef} className="relative hidden lg:block w-48 xl:w-64">
              <form onSubmit={handleSearchSubmit}>
                <Search className="w-3.5 h-3.5 text-navy-700/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => searchQuery.trim().length >= 2 && setSearchOpen(true)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products, SKU, brand..."
                  aria-label="Search products, brands, and services"
                  className="w-full pl-8 pr-3 py-1.5 xl:py-2 text-[13px] bg-stone-100/90 border border-stone-200 rounded-full text-navy-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500 focus:bg-white transition-all"
                />
              </form>

              {searchOpen && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-stone-200 overflow-hidden z-50">
                  <div className="px-4 py-2.5 bg-navy-50/70 border-b border-stone-100 flex items-center justify-between text-xs text-slate-600">
                    <span>{searching ? "Searching catalog..." : `${searchResults.length} active result(s)`}</span>
                    <button
                      type="button"
                      onClick={handleSearchSubmit}
                      className="text-navy-900 font-semibold hover:text-gold-600"
                    >
                      View all
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
                    {searchResults.length === 0 && !searching && (
                      <div className="p-5 text-center text-sm text-slate-500">
                        No active products or services match &ldquo;{searchQuery}&rdquo;.
                      </div>
                    )}
                    {searchResults.map((item) => (
                      <Link
                        key={`${item.itemType}-${item.id}`}
                        href={item.targetUrl}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-start gap-3 p-3 hover:bg-gold-50/40 transition-colors"
                      >
                        <img
                          src={item.imageUrl || "/images/tiles/marble-calacatta.jpg"}
                          alt={item.title}
                          className="w-11 h-11 rounded-lg object-cover border border-stone-200 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                item.itemType === "Product"
                                  ? "bg-navy-100 text-navy-900"
                                  : "bg-gold-100 text-gold-700"
                              }`}
                            >
                              {item.itemType === "Product" ? <Layers className="w-2.5 h-2.5" /> : <Briefcase className="w-2.5 h-2.5" />}
                              {item.itemType}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">{item.code}</span>
                          </div>
                          <p className="text-sm font-semibold text-navy-950 truncate">{item.title}</p>
                          <p className="text-xs text-slate-500 truncate">{item.categoryOrType}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((v) => !v);
                setMobileOpen(false);
              }}
              className="lg:hidden p-2 rounded-lg text-navy-900 hover:bg-gold-50 hover:text-gold-700 transition-colors"
              aria-label="Toggle search bar"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(!mobileOpen);
                setMobileSearchOpen(false);
              }}
              className="lg:hidden p-2 rounded-lg text-navy-900 hover:bg-gold-50 hover:text-gold-700 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Quick Search Bar */}
      {mobileSearchOpen && (
        <div className="lg:hidden bg-white border-t border-stone-200 px-3 py-2.5 shadow-md">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-navy-700/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, SKU, brand..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-stone-50 border border-stone-300 rounded-lg text-navy-950 focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
              />
            </div>
            <button
              type="submit"
              className="btn-showroom btn-showroom-gold px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0"
            >
              <span>Go</span>
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-stone-200 px-4 py-4 space-y-2 shadow-xl max-h-[82vh] overflow-y-auto">
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, SKU, brand..."
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-stone-100 border border-stone-200 rounded-lg"
            />
          </form>

          <Link href="/" className="block px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50">
            Home
          </Link>

          {/* Collections -> Division -> Category Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setMobileCollectionsOpen(!mobileCollectionsOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50"
            >
              <span>Collections</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileCollectionsOpen ? "rotate-180" : ""}`} />
            </button>
            {mobileCollectionsOpen && (
              <div className="pl-3 pr-1 space-y-1.5 mt-1 border-l-2 border-gold-500/40 ml-3">
                {divisions.map((div) => {
                  const isOpen = mobileExpandedDivId === div.id;
                  return (
                    <div key={div.id} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setMobileExpandedDivId(isOpen ? null : div.id)}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-semibold text-navy-900 bg-stone-50"
                      >
                        <span className="flex items-center gap-2">
                          {renderDivisionIcon(div.iconName, "w-3.5 h-3.5 text-gold-600")}
                          {div.name}
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      {isOpen && (
                        <div className="pl-4 space-y-0.5">
                          <Link
                            href={`/divisions/${div.slug}`}
                            className="block px-2.5 py-1.5 text-xs font-bold uppercase tracking-wider text-gold-600"
                          >
                            All {div.name} →
                          </Link>
                          {div.categories.map((c) => (
                            <Link
                              key={c.id}
                              href={`/collections/${c.slug}`}
                              className="block px-2.5 py-1.5 rounded-md text-sm text-slate-700 hover:bg-stone-50 hover:text-navy-900"
                            >
                              {c.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                <Link href="/collections" className="block px-3 py-2 text-sm font-semibold text-gold-600">
                  View All Collections →
                </Link>
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setMobileSolutionsOpen(!mobileSolutionsOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50"
            >
              <span>Solutions</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileSolutionsOpen ? "rotate-180" : ""}`} />
            </button>
            {mobileSolutionsOpen && (
              <div className="pl-4 space-y-1 mt-1 border-l-2 border-gold-500/40 ml-3">
                <Link href="/surfaces" className="block px-3 py-2 text-sm text-slate-700">
                  Surface Applications &amp; 360°
                </Link>
                <Link href="/features" className="block px-3 py-2 text-sm text-slate-700">
                  Tile Engineering Features
                </Link>
                <Link href="/services" className="block px-3 py-2 text-sm text-slate-700">
                  PACARD Services &amp; AMC
                </Link>
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setMobileResourcesOpen(!mobileResourcesOpen)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50"
            >
              <span>Resources</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileResourcesOpen ? "rotate-180" : ""}`} />
            </button>
            {mobileResourcesOpen && (
              <div className="pl-4 space-y-1 mt-1 border-l-2 border-gold-500/40 ml-3">
                <Link href="/catalog" className="block px-3 py-2 text-sm text-slate-700">
                  Digital Catalogs &amp; Brochures
                </Link>
                <Link href="/resources/warranty" className="block px-3 py-2 text-sm text-slate-700">
                  Warranty &amp; Assurance
                </Link>
                <Link href="/resources/installation-guide" className="block px-3 py-2 text-sm text-slate-700">
                  Installation Guide
                </Link>
              </div>
            )}
          </div>

          <Link href="/about" className="block px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50">
            About Us
          </Link>
          <Link href="/contact" className="block px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50">
            Contact Us
          </Link>
        </div>
      )}
    </header>
  );
}
