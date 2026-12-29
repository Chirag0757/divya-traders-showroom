"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Menu,
  Search,
  Sparkles,
  X,
  ArrowRight,
  Layers,
  Briefcase,
} from "lucide-react";
import type { Category, SearchResultItem } from "@/lib/types";
import { searchShowroom } from "@/lib/api";

interface NavbarProps {
  initialCategories?: Category[];
}

export function Navbar({ initialCategories = [] }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [mobileCollectionsOpen, setMobileCollectionsOpen] = useState(false);
  const [mobileResourcesOpen, setMobileResourcesOpen] = useState(false);

  // Unified search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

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
    setCollectionsOpen(false);
    setResourcesOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/90 glass-nav shadow-xs">
      {/* Top architectural utility strip */}
      <div className="bg-stone-100 text-slate-600 text-xs py-1.5 px-4 hidden md:block border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <p className="tracking-wide flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-gold-600" />
            <span>Divya Traders Architectural Porcelain &amp; Digital Tile Showroom</span>
          </p>
          <div className="flex items-center gap-5">
            <Link href="/services" className="hover:text-navy-950 transition-colors">
              PACARD Services
            </Link>
            <Link href="/catalog" className="hover:text-navy-950 transition-colors font-semibold text-gold-600">
              Digital Catalog
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/images/divya-traders-logo.png"
              alt="Divya Traders"
              className="h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 text-[14px] font-medium text-navy-950">
            <Link
              href="/"
              className={`px-3 py-2 rounded-md transition-colors ${
                pathname === "/" ? "text-gold-600 font-semibold" : "hover:text-navy-700 hover:bg-stone-100/70"
              }`}
            >
              Home
            </Link>
            <Link
              href="/features"
              className={`px-3 py-2 rounded-md transition-colors ${
                pathname === "/features" ? "text-gold-600 font-semibold" : "hover:text-navy-700 hover:bg-stone-100/70"
              }`}
            >
              Features
            </Link>
            <Link
              href="/surfaces"
              className={`px-3 py-2 rounded-md transition-colors ${
                pathname?.startsWith("/surfaces") ? "text-gold-600 font-semibold" : "hover:text-navy-700 hover:bg-stone-100/70"
              }`}
            >
              Surface
            </Link>

            {/* Collections Dynamic Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCollectionsOpen(true)}
              onMouseLeave={() => setCollectionsOpen(false)}
            >
              <Link
                href="/collections"
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-md transition-colors ${
                  pathname?.startsWith("/collections") ? "text-gold-600 font-semibold" : "hover:text-navy-700 hover:bg-stone-100/70"
                }`}
              >
                Collections
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${collectionsOpen ? "rotate-180" : ""}`} />
              </Link>

              {collectionsOpen && (
                <div className="absolute left-0 top-full pt-2 w-[21rem] z-50">
                  <div className="bg-white rounded-xl shadow-2xl border border-stone-200 overflow-hidden p-2.5">
                    <div className="px-3 py-2 text-[11px] uppercase tracking-widest font-semibold text-gold-600 border-b border-stone-100 mb-2">
                      Tile Collections
                    </div>
                    <div className="max-h-[21rem] overflow-y-auto collections-scroll pr-2 space-y-1.5">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/collections/${cat.slug}`}
                          prefetch
                          className="flex items-center gap-3 px-2.5 py-2 rounded-lg border border-transparent hover:border-stone-200/80 hover:bg-stone-50 transition-colors group"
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
                            <p className="text-sm font-semibold text-navy-900 group-hover:text-gold-600 truncate">
                              {cat.name}
                            </p>
                            <p className="text-xs text-slate-500">{cat.productCount} designs</p>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all" />
                        </Link>
                      ))}
                    </div>
                    <Link
                      href="/collections"
                      className="btn-showroom btn-showroom-gold mt-2.5 flex items-center justify-center gap-1.5 w-full py-2.5 bg-gold-500 text-navy-950 text-xs font-bold tracking-wider uppercase rounded-lg hover:bg-gold-400 transition-colors"
                    >
                      View All Collections
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/catalog"
              className={`px-3 py-2 rounded-md transition-colors ${
                pathname === "/catalog" || pathname === "/resources/catalog"
                  ? "text-gold-600 font-semibold"
                  : "hover:text-navy-700 hover:bg-stone-100/70"
              }`}
            >
              Catalog
            </Link>

            <Link
              href="/our-service"
              className={`px-3 py-2 rounded-md transition-colors ${
                pathname === "/our-service"
                  ? "text-gold-600 font-semibold"
                  : "hover:text-navy-700 hover:bg-stone-100/70"
              }`}
            >
              Our Service
            </Link>

            {/* Resources Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setResourcesOpen(true)}
              onMouseLeave={() => setResourcesOpen(false)}
            >
              <button
                type="button"
                className={`inline-flex items-center gap-1 px-3 py-2 rounded-md transition-colors ${
                  pathname?.startsWith("/resources") ? "text-gold-600 font-semibold" : "hover:text-navy-700 hover:bg-stone-100/70"
                }`}
              >
                Resources
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${resourcesOpen ? "rotate-180" : ""}`} />
              </button>

              {resourcesOpen && (
                <div className="absolute left-0 top-full pt-2 w-60 z-50">
                  <div className="bg-white rounded-xl shadow-2xl border border-stone-200 p-2 space-y-1">
                    <Link
                      href="/resources/warranty"
                      className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-navy-900 hover:bg-stone-50 hover:text-gold-600 transition-colors"
                    >
                      Warranty &amp; Assurance
                    </Link>
                    <Link
                      href="/resources/installation-guide"
                      className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-navy-900 hover:bg-stone-50 hover:text-gold-600 transition-colors"
                    >
                      Installation Guide
                    </Link>
                    <Link
                      href="/services"
                      className="block px-3.5 py-2.5 rounded-lg text-sm font-medium text-navy-900 hover:bg-stone-50 hover:text-gold-600 transition-colors border-t border-stone-100 mt-1 pt-2.5"
                    >
                      PACARD Services
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/about"
              className={`px-3 py-2 rounded-md transition-colors ${
                pathname === "/about" ? "text-gold-600 font-semibold" : "hover:text-navy-700 hover:bg-stone-100/70"
              }`}
            >
              About Us
            </Link>
            <Link
              href="/contact"
              className={`px-3 py-2 rounded-md transition-colors ${
                pathname === "/contact" ? "text-gold-600 font-semibold" : "hover:text-navy-700 hover:bg-stone-100/70"
              }`}
            >
              Contact Us
            </Link>
          </nav>

          {/* Unified Search Box (Products + PACARD Services) */}
          <div className="flex items-center gap-2">
            <div ref={searchBoxRef} className="relative hidden sm:block w-56 xl:w-64">
              <form onSubmit={handleSearchSubmit}>
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onFocus={() => searchQuery.trim().length >= 2 && setSearchOpen(true)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tiles or PACARD..."
                  aria-label="Search products and PACARD services"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-stone-100/90 border border-stone-200 rounded-full focus:outline-none focus:ring-2 focus:ring-gold-500/50 focus:bg-white transition-all"
                />
              </form>

              {searchOpen && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-stone-200 overflow-hidden z-50">
                  <div className="px-4 py-2.5 bg-stone-50 border-b border-stone-100 flex items-center justify-between text-xs text-slate-500">
                    <span>{searching ? "Searching showroom..." : `${searchResults.length} active result(s)`}</span>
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
                        No active tiles or PACARD services match &ldquo;{searchQuery}&rdquo;.
                      </div>
                    )}
                    {searchResults.map((item) => (
                      <Link
                        key={`${item.itemType}-${item.id}`}
                        href={item.targetUrl}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-start gap-3 p-3 hover:bg-stone-50 transition-colors"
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
                                  ? "bg-navy-900/10 text-navy-900"
                                  : "bg-gold-500/20 text-gold-600"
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
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-navy-900 hover:bg-stone-100"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-stone-200 px-4 py-4 space-y-2 shadow-xl max-h-[82vh] overflow-y-auto">
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or PACARD services..."
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-stone-100 border border-stone-200 rounded-lg"
            />
          </form>

          <Link href="/" className="block px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50">
            Home
          </Link>
          <Link href="/features" className="block px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50">
            Features
          </Link>
          <Link href="/surfaces" className="block px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50">
            Surface
          </Link>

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
              <div className="pl-4 pr-2 space-y-1 mt-1 border-l-2 border-gold-500/40 ml-3 max-h-64 overflow-y-auto collections-scroll">
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    href={`/collections/${c.slug}`}
                    className="block px-3 py-2 rounded-md text-sm text-slate-700 hover:bg-stone-50 hover:text-navy-900"
                  >
                    {c.name}
                  </Link>
                ))}
                <Link href="/collections" className="block px-3 py-2 text-sm font-semibold text-gold-600">
                  View All Collections →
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
                <Link href="/resources/warranty" className="block px-3 py-2 text-sm text-slate-700">
                  Warranty
                </Link>
                <Link href="/resources/installation-guide" className="block px-3 py-2 text-sm text-slate-700">
                  Installation Guide
                </Link>
                <Link href="/services" className="block px-3 py-2 text-sm text-slate-700">
                  PACARD Services
                </Link>
              </div>
            )}
          </div>

          <Link href="/catalog" className="block px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50">
            Catalog
          </Link>
          <Link href="/our-service" className="block px-3 py-2.5 rounded-lg font-medium text-navy-900 hover:bg-stone-50">
            Our Service
          </Link>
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
