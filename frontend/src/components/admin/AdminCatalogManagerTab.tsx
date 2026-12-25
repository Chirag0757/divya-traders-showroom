"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Box, Edit2, Eye, EyeOff, Plus, Trash2, Upload } from "lucide-react";
import type { ApiResponse, Category, PagedResponse, Product } from "@/lib/types";
import { apiFetch } from "@/lib/api";
import { AdminModal } from "./AdminModal";
import { AdminPaginationBar } from "./AdminPaginationBar";
import { CustomSelect } from "@/components/CustomSelect";

interface AdminCatalogManagerTabProps {
  token: string;
  categories: Category[];
  totalProductsCount: number;
  initialSubTab?: "products" | "categories";
  onRefresh: () => Promise<void>;
}

const EMPTY_PAGED = <T,>(pageSize: number): PagedResponse<T> => ({
  items: [],
  pageNumber: 1,
  pageSize,
  totalRecords: 0,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
});

export function AdminCatalogManagerTab({
  token,
  categories,
  totalProductsCount,
  initialSubTab = "products",
  onRefresh,
}: AdminCatalogManagerTabProps) {
  const [subTab, setSubTab] = useState<"products" | "categories">(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Server-side Products state
  const [prodSearch, setProdSearch] = useState("");
  const [debouncedProdSearch, setDebouncedProdSearch] = useState("");
  const [prodCatFilter, setProdCatFilter] = useState<string>("all");
  const [prodStockFilter, setProdStockFilter] = useState<string>("all");
  const [prodPage, setProdPage] = useState(1);
  const [prodPageSize, setProdPageSize] = useState(10);
  const [prodLoading, setProdLoading] = useState(false);
  const [prodPaged, setProdPaged] = useState<PagedResponse<Product>>(() => EMPTY_PAGED(10));

  // Server-side Categories state
  const [catSearch, setCatSearch] = useState("");
  const [debouncedCatSearch, setDebouncedCatSearch] = useState("");
  const [catPage, setCatPage] = useState(1);
  const [catPageSize, setCatPageSize] = useState(10);
  const [catLoading, setCatLoading] = useState(false);
  const [catPaged, setCatPaged] = useState<PagedResponse<Category>>(() => EMPTY_PAGED(10));

  // Category Form State
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImg, setCatImg] = useState("/images/tiles/marble-calacatta.jpg");
  const [catActive, setCatActive] = useState(true);
  const [catFeatured, setCatFeatured] = useState(true);
  const [catOrder, setCatOrder] = useState(1);

  // Product Form State
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [prodFormOpen, setProdFormOpen] = useState(false);
  const [pCatId, setPCatId] = useState<number>(categories[0]?.id || 1);
  const [pName, setPName] = useState("");
  const [pCode, setPCode] = useState("");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pImg, setPImg] = useState("/images/tiles/marble-calacatta.jpg");
  const [pGallery, setPGallery] = useState("");
  const [pDims, setPDims] = useState("600 × 1200 mm");
  const [pThick, setPThick] = useState("9.5 mm");
  const [pCarton, setPCarton] = useState("1.44 sq.m / 2 slabs");
  const [pColors, setPColors] = useState("Ivory White, Warm Gold");
  const [pFinishes, setPFinishes] = useState("High Gloss, Satin Matte");
  const [pApps, setPApps] = useState("Floor, Wall");
  const [pFeatures, setPFeatures] = useState("Water resistant, Rectified edge, Stain resistant");
  const [pSpecsText, setPSpecsText] = useState("Water Absorption: < 0.2%\nAbrasion: PEI Class IV");
  const [pShow360, setPShow360] = useState(true);
  const [pScene360, setPScene360] = useState("living-room");
  const [pActive, setPActive] = useState(true);
  const [pFeatured, setPFeatured] = useState(false);
  const [pOutOfStock, setPOutOfStock] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const authHeaders = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedProdSearch(prodSearch), 250);
    return () => clearTimeout(t);
  }, [prodSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedCatSearch(catSearch), 250);
    return () => clearTimeout(t);
  }, [catSearch]);

  const loadProducts = useCallback(async () => {
    setProdLoading(true);
    try {
      const params = new URLSearchParams({
        pageNumber: String(prodPage),
        pageSize: String(prodPageSize),
        sortBy: "UpdatedAtUtc",
        sortDirection: "DESC",
      });
      if (debouncedProdSearch.trim()) params.set("search", debouncedProdSearch.trim());
      if (prodCatFilter !== "all") params.set("categoryId", prodCatFilter);
      if (prodStockFilter === "in-stock") params.set("isOutOfStock", "false");
      if (prodStockFilter === "out-of-stock") params.set("isOutOfStock", "true");

      const res = await apiFetch<ApiResponse<PagedResponse<Product>>>(`/api/products?${params}`, {
        headers: authHeaders,
      });
      setProdPaged(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products.");
    } finally {
      setProdLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, prodPage, prodPageSize, debouncedProdSearch, prodCatFilter, prodStockFilter]);

  const loadCategories = useCallback(async () => {
    setCatLoading(true);
    try {
      const params = new URLSearchParams({
        pageNumber: String(catPage),
        pageSize: String(catPageSize),
        sortBy: "DisplayOrder",
        sortDirection: "ASC",
      });
      if (debouncedCatSearch.trim()) params.set("search", debouncedCatSearch.trim());

      const res = await apiFetch<ApiResponse<PagedResponse<Category>>>(`/api/categories?${params}`, {
        headers: authHeaders,
      });
      setCatPaged(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories.");
    } finally {
      setCatLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, catPage, catPageSize, debouncedCatSearch]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (subTab === "categories") {
      loadCategories();
    }
  }, [subTab, loadCategories]);

  const uploadFile = async (file: File, folder: string, onUrl: (url: string) => void) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/uploads?folder=${encodeURIComponent(folder)}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Upload failed");
      }
      const data = await res.json();
      const payload = data.data ?? data;
      onUrl(payload.url);
      if (payload.originalBytes && payload.compressedBytes && payload.compressedBytes < payload.originalBytes) {
        const origKb = (payload.originalBytes / 1024).toFixed(0);
        const compKb = (payload.compressedBytes / 1024).toFixed(0);
        setNotice(`Image uploaded & compressed (${origKb} KB → ${compKb} KB, -${payload.savedPercent}%).`);
      } else {
        setNotice("Image uploaded successfully.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const openNewCategory = () => {
    setError(null);
    setNotice(null);
    setEditingCat(null);
    setCatName("");
    setCatSlug("");
    setCatDesc("");
    setCatImg("/images/tiles/marble-calacatta.jpg");
    setCatActive(true);
    setCatFeatured(true);
    setCatOrder(categories.length + 1);
    setCatFormOpen(true);
  };

  const openEditCategory = (c: Category) => {
    setError(null);
    setNotice(null);
    setEditingCat(c);
    setCatName(c.name);
    setCatSlug(c.slug);
    setCatDesc(c.description);
    setCatImg(c.imageUrl);
    setCatActive(c.isActive);
    setCatFeatured(c.isFeatured);
    setCatOrder(c.displayOrder);
    setCatFormOpen(true);
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      const payload = {
        name: catName,
        slug: catSlug || null,
        description: catDesc,
        imageUrl: catImg,
        isActive: catActive,
        isFeatured: catFeatured,
        displayOrder: Number(catOrder),
      };
      if (editingCat) {
        await apiFetch(`/api/categories/${editingCat.id}`, {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Category "${catName}" updated.`);
      } else {
        await apiFetch("/api/categories", {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Category "${catName}" created.`);
      }
      setCatFormOpen(false);
      await Promise.all([loadCategories(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (c: Category) => {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/categories/${c.id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setNotice(`Category "${c.name}" deleted.`);
      await Promise.all([loadCategories(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete category.");
    }
  };

  const openNewProduct = () => {
    setError(null);
    setNotice(null);
    setEditingProd(null);
    setPCatId(categories[0]?.id || 1);
    setPName("");
    setPCode(`DT-${Math.floor(100 + Math.random() * 899)}`);
    setPShortDesc("");
    setPDesc("");
    setPImg("/images/tiles/marble-calacatta.jpg");
    setPGallery("");
    setPDims("600 × 1200 mm");
    setPThick("9.5 mm");
    setPCarton("1.44 sq.m / 2 slabs");
    setPColors("Ivory White, Warm Gold");
    setPFinishes("High Gloss, Satin Matte");
    setPApps("Floor, Wall");
    setPFeatures("Water resistant, Rectified edge, Stain resistant");
    setPSpecsText("Water Absorption: < 0.2%\nAbrasion: PEI Class IV\nSlip Rating: R10");
    setPShow360(true);
    setPScene360("living-room");
    setPActive(true);
    setPFeatured(false);
    setPOutOfStock(false);
    setProdFormOpen(true);
  };

  const openEditProduct = (p: Product) => {
    setError(null);
    setNotice(null);
    setEditingProd(p);
    setPCatId(p.categoryId);
    setPName(p.name);
    setPCode(p.productCode);
    setPShortDesc(p.shortDescription);
    setPDesc(p.description);
    setPImg(p.primaryImageUrl);
    setPGallery(p.galleryImages.join(", "));
    setPDims(p.dimensions);
    setPThick(p.thickness);
    setPCarton(p.cartonCoverage);
    setPColors(p.colors.join(", "));
    setPFinishes(p.finishes.join(", "));
    setPApps(p.applications.join(", "));
    setPFeatures(p.features.join(", "));
    setPSpecsText(
      Object.entries(p.specifications)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n")
    );
    setPShow360(p.show360View);
    setPScene360(p.defaultScene360 || "living-room");
    setPActive(p.isActive);
    setPFeatured(p.isFeatured);
    setPOutOfStock(Boolean(p.isOutOfStock));
    setProdFormOpen(true);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSaving(true);
    const splitCsv = (v: string) =>
      v
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    const specsObj: Record<string, string> = {};
    pSpecsText.split("\n").forEach((line) => {
      const idx = line.indexOf(":");
      if (idx > 0) {
        specsObj[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
      }
    });

    const galleryList = splitCsv(pGallery);
    const payload = {
      categoryId: Number(pCatId),
      name: pName,
      slug: null,
      productCode: pCode,
      shortDescription: pShortDesc,
      description: pDesc,
      primaryImageUrl: pImg,
      galleryImages: galleryList.length > 0 ? galleryList : [pImg],
      dimensions: pDims,
      thickness: pThick,
      cartonCoverage: pCarton,
      colors: splitCsv(pColors),
      finishes: splitCsv(pFinishes),
      specifications: specsObj,
      features: splitCsv(pFeatures),
      applications: splitCsv(pApps),
      show360View: pShow360,
      defaultScene360: pScene360,
      isActive: pActive,
      isFeatured: pFeatured,
      isOutOfStock: pOutOfStock,
    };

    try {
      if (editingProd) {
        await apiFetch(`/api/products/${editingProd.id}`, {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Product "${pName}" updated.`);
      } else {
        await apiFetch("/api/products", {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Product "${pName}" created.`);
        setProdPage(1);
      }
      setProdFormOpen(false);
      await Promise.all([loadProducts(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const toggleProductFlag = async (p: Product, field: "isActive" | "show360View" | "isOutOfStock") => {
    setError(null);
    try {
      await apiFetch(`/api/products/${p.id}/visibility`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ [field]: !p[field] }),
      });
      await Promise.all([loadProducts(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update product status.");
    }
  };

  const softDeleteProduct = async (p: Product) => {
    if (!confirm(`Soft-delete "${p.name}" (${p.productCode})? It will no longer appear on the public showroom.`)) return;
    setError(null);
    try {
      await apiFetch(`/api/products/${p.id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setNotice(`Product "${p.name}" soft-deleted.`);
      await Promise.all([loadProducts(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product.");
    }
  };

  const prodBadgeCount = prodPaged.totalRecords || totalProductsCount;

  return (
    <div className="space-y-6">
      {error && !prodFormOpen && !catFormOpen && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}
      {notice && !prodFormOpen && !catFormOpen && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl bg-white border border-stone-200 p-1">
          <button
            type="button"
            onClick={() => setSubTab("products")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
              subTab === "products" ? "bg-navy-900 text-white" : "text-slate-600 hover:text-navy-900"
            }`}
          >
            Products ({prodBadgeCount})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("categories")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
              subTab === "categories" ? "bg-navy-900 text-white" : "text-slate-600 hover:text-navy-900"
            }`}
          >
            Categories ({catPaged.totalRecords || categories.length})
          </button>
        </div>

        <button
          type="button"
          onClick={subTab === "products" ? openNewProduct : openNewCategory}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {subTab === "products" ? "Add New Tile" : "Add New Category"}
        </button>
      </div>

      {/* PRODUCTS TABLE (SERVER-SIDE PAGINATED) */}
      {subTab === "products" && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 bg-stone-50/70">
            <input
              type="search"
              value={prodSearch}
              onChange={(e) => {
                setProdSearch(e.target.value);
                setProdPage(1);
              }}
              placeholder="Search tiles by name, SKU, or category..."
              className="flex-1 min-w-[220px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg"
            />
            <CustomSelect
              ariaLabel="Filter by category"
              value={prodCatFilter}
              onChange={(val) => {
                setProdCatFilter(val);
                setProdPage(1);
              }}
              options={[
                { value: "all", label: `All Categories (${totalProductsCount})` },
                ...categories.map((c) => ({ value: String(c.id), label: `${c.name} (${c.productCount})` })),
              ]}
              className="min-w-[200px]"
            />
            <CustomSelect
              ariaLabel="Filter by stock availability"
              value={prodStockFilter}
              onChange={(val) => {
                setProdStockFilter(val);
                setProdPage(1);
              }}
              options={[
                { value: "all", label: "All Availability" },
                { value: "in-stock", label: "In Stock" },
                { value: "out-of-stock", label: "Out of Stock" },
              ]}
              className="min-w-[160px]"
            />
            <span className="text-xs font-mono text-slate-500">
              {prodLoading ? "Loading..." : `${prodPaged.totalRecords} matching · Page ${prodPaged.pageNumber}/${Math.max(1, prodPaged.totalPages)}`}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-slate-500 border-b border-stone-200">
                <tr>
                  <th className="px-5 py-3.5">Tile</th>
                  <th className="px-5 py-3.5">SKU</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Dimensions</th>
                  <th className="px-5 py-3.5 text-center">Availability</th>
                  <th className="px-5 py-3.5 text-center">360° View</th>
                  <th className="px-5 py-3.5 text-center">Visibility</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-stone-100 ${prodLoading ? "opacity-60" : ""}`}>
                {prodPaged.items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-10 text-center text-slate-500 text-sm">
                      {prodLoading ? "Loading products..." : "No matching tile products found."}
                    </td>
                  </tr>
                ) : (
                  prodPaged.items.map((p) => (
                    <tr key={p.id} className="hover:bg-stone-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.primaryImageUrl}
                            alt={p.name}
                            onError={(e) => {
                              e.currentTarget.style.visibility = "hidden";
                            }}
                            className="w-11 h-11 rounded-lg object-cover border border-stone-200 bg-stone-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-navy-950 truncate">{p.name}</p>
                            <p className="text-xs text-slate-500 truncate">{p.applications.join(", ")}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-600">{p.productCode}</td>
                      <td className="px-5 py-3.5 text-slate-700">{p.categoryName}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">{p.dimensions}</td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleProductFlag(p, "isOutOfStock")}
                          title="Toggle stock status independently of visibility and 360° view"
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                            p.isOutOfStock
                              ? "bg-rose-100 text-rose-700 hover:bg-rose-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                          }`}
                        >
                          {p.isOutOfStock ? "Out of Stock" : "In Stock"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleProductFlag(p, "show360View")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            p.show360View ? "bg-gold-100 text-gold-600" : "bg-stone-100 text-slate-500"
                          }`}
                        >
                          <Box className="w-3.5 h-3.5" />
                          {p.show360View ? "ON" : "OFF"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleProductFlag(p, "isActive")}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            p.isActive ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-slate-600"
                          }`}
                        >
                          {p.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          {p.isActive ? "Active" : "Hidden"}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="p-2 rounded-lg text-navy-900 hover:bg-stone-100"
                          title="Edit tile"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => softDeleteProduct(p)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          title="Soft delete tile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <AdminPaginationBar
            pageNumber={prodPaged.pageNumber}
            pageSize={prodPageSize}
            totalRecords={prodPaged.totalRecords}
            totalPages={prodPaged.totalPages}
            hasPreviousPage={prodPaged.hasPreviousPage}
            hasNextPage={prodPaged.hasNextPage}
            loading={prodLoading}
            onPageChange={setProdPage}
            onPageSizeChange={(size) => {
              setProdPageSize(size);
              setProdPage(1);
            }}
          />
        </div>
      )}

      {/* CATEGORIES TABLE (SERVER-SIDE PAGINATED) */}
      {subTab === "categories" && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 bg-stone-50/70">
            <input
              type="search"
              value={catSearch}
              onChange={(e) => {
                setCatSearch(e.target.value);
                setCatPage(1);
              }}
              placeholder="Search categories by name or slug..."
              className="flex-1 min-w-[220px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg"
            />
            <span className="text-xs font-mono text-slate-500">
              {catLoading ? "Loading..." : `${catPaged.totalRecords} matching · Page ${catPaged.pageNumber}/${Math.max(1, catPaged.totalPages)}`}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-slate-500 border-b border-stone-200">
                <tr>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Slug</th>
                  <th className="px-5 py-3.5 text-center">Products</th>
                  <th className="px-5 py-3.5 text-center">Order</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-stone-100 ${catLoading ? "opacity-60" : ""}`}>
                {catPaged.items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-500 text-sm">
                      {catLoading ? "Loading categories..." : "No matching categories found."}
                    </td>
                  </tr>
                ) : (
                  catPaged.items.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={c.imageUrl}
                            alt={c.name}
                            className="w-11 h-11 rounded-lg object-cover border border-stone-200 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-navy-950">{c.name}</p>
                            <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">{c.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{c.slug}</td>
                      <td className="px-5 py-3.5 text-center font-semibold text-navy-900">{c.productCount}</td>
                      <td className="px-5 py-3.5 text-center text-slate-600">{c.displayOrder}</td>
                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            c.isActive ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-slate-600"
                          }`}
                        >
                          {c.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditCategory(c)}
                          className="p-2 rounded-lg text-navy-900 hover:bg-stone-100"
                          title="Edit category"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(c)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete category (blocked if products exist)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <AdminPaginationBar
            pageNumber={catPaged.pageNumber}
            pageSize={catPageSize}
            totalRecords={catPaged.totalRecords}
            totalPages={catPaged.totalPages}
            hasPreviousPage={catPaged.hasPreviousPage}
            hasNextPage={catPaged.hasNextPage}
            loading={catLoading}
            onPageChange={setCatPage}
            onPageSizeChange={(size) => {
              setCatPageSize(size);
              setCatPage(1);
            }}
          />
        </div>
      )}

      {/* CATEGORY MODAL */}
      {catFormOpen && (
        <AdminModal
          title={editingCat ? `Edit Category: ${editingCat.name}` : "Create Tile Category"}
          onClose={() => setCatFormOpen(false)}
          onSubmit={saveCategory}
          submitLabel="Save Category"
          maxWidthClass="max-w-4xl"
          error={error}
          notice={notice}
          submitting={saving}
        >
          {/* Row 1: 3 fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Category Name *</label>
              <input
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Slug (optional)</label>
              <input
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder="auto-generated"
                className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
              <input
                type="number"
                value={catOrder}
                onChange={(e) => setCatOrder(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          {/* Row 2: Image + Status flags */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={catImg}
                  disabled
                  readOnly
                  className="flex-1 px-3.5 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold cursor-pointer hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadFile(f, "categories", setCatImg);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="flex items-center gap-5 pb-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={catActive} onChange={(e) => setCatActive(e.target.checked)} />
                Active
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={catFeatured} onChange={(e) => setCatFeatured(e.target.checked)} />
                Featured
              </label>
            </div>
          </div>

          {/* Bottom: Description */}
          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea
              rows={3}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg"
            />
          </div>
        </AdminModal>
      )}

      {/* PRODUCT MODAL */}
      {prodFormOpen && (
        <AdminModal
          title={editingProd ? `Edit Tile: ${editingProd.name}` : "Add New Showroom Tile"}
          onClose={() => setProdFormOpen(false)}
          onSubmit={saveProduct}
          submitLabel="Save Tile Product"
          maxWidthClass="max-w-5xl"
          error={error}
          notice={notice}
          submitting={saving}
        >
          {/* Row 1: Tile Name | Product Code (SKU) | Category */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Tile Name *</label>
              <input
                required
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Product Code (SKU) *</label>
              <input
                required
                value={pCode}
                onChange={(e) => setPCode(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Category *</label>
              <CustomSelect
                ariaLabel="Category"
                value={String(pCatId)}
                onChange={(val) => setPCatId(Number(val))}
                options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
                className="w-full"
              />
            </div>
          </div>

          {/* Row 2: Default 360° Scene | Primary Image URL & Upload */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Default 360° Scene</label>
              <CustomSelect
                ariaLabel="Default 360° Scene"
                value={pScene360}
                onChange={setPScene360}
                options={[
                  { value: "living-room", label: "Living Room" },
                  { value: "kitchen", label: "Kitchen & Island" },
                  { value: "bathroom", label: "Spa Bathroom" },
                  { value: "terrace", label: "Outdoor Terrace" },
                  { value: "garden", label: "Garden Courtyard" },
                  { value: "bedroom", label: "Master Bedroom" },
                ]}
                className="w-full"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Primary Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={pImg}
                  disabled
                  readOnly
                  className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold cursor-pointer hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadFile(f, "products", setPImg);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Row 3: Dimensions | Thickness | Carton Coverage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Dimensions</label>
              <input value={pDims} onChange={(e) => setPDims(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Thickness</label>
              <input value={pThick} onChange={(e) => setPThick(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Carton Coverage</label>
              <input value={pCarton} onChange={(e) => setPCarton(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          {/* Row 4: Colors | Finishes | Applications */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Colors (comma-separated)</label>
              <input value={pColors} onChange={(e) => setPColors(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Finishes (comma-separated)</label>
              <input value={pFinishes} onChange={(e) => setPFinishes(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Applications (Floor, Wall, Garden, Terrace)</label>
              <input value={pApps} onChange={(e) => setPApps(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          {/* Row 5: Features | Technical Specs | Visibility Checkboxes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Features (comma-separated)</label>
              <textarea rows={3} value={pFeatures} onChange={(e) => setPFeatures(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Technical Specs (Key: Value per line)</label>
              <textarea rows={3} value={pSpecsText} onChange={(e) => setPSpecsText(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono text-xs" />
            </div>
            <div className="flex flex-col justify-center gap-2.5 p-3.5 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Availability &amp; Visibility</span>
              <div>
                <label className="block text-[11px] font-semibold text-navy-900 mb-1">Stock Availability</label>
                <CustomSelect
                  size="sm"
                  ariaLabel="Stock Availability"
                  value={pOutOfStock ? "out-of-stock" : "in-stock"}
                  onChange={(val) => setPOutOfStock(val === "out-of-stock")}
                  options={[
                    { value: "in-stock", label: "In Stock" },
                    { value: "out-of-stock", label: "Out of Stock" },
                  ]}
                  className="w-full"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-navy-900">
                <input type="checkbox" checked={pShow360} onChange={(e) => setPShow360(e.target.checked)} />
                Show 360° Room View
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-navy-900">
                <input type="checkbox" checked={pActive} onChange={(e) => setPActive(e.target.checked)} />
                Active on Website
              </label>
              <label className="flex items-center gap-2 text-xs font-medium text-navy-900">
                <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} />
                Featured on Home
              </label>
            </div>
          </div>

          {/* Bottom Row: Short Description | Full Description (2 fields in 1 row) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-stone-200">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Short Description</label>
              <textarea
                rows={3}
                value={pShortDesc}
                onChange={(e) => setPShortDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Full Description</label>
              <textarea
                rows={3}
                value={pDesc}
                onChange={(e) => setPDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
