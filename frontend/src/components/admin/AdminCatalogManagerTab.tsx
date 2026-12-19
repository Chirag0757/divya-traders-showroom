"use client";

import React, { useState } from "react";
import { Edit2, Eye, EyeOff, Plus, Trash2, Upload, Box } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { apiFetch } from "@/lib/api";

interface AdminCatalogManagerTabProps {
  token: string;
  categories: Category[];
  products: Product[];
  onRefresh: () => Promise<void>;
}

export function AdminCatalogManagerTab({
  token,
  categories,
  products,
  onRefresh,
}: AdminCatalogManagerTabProps) {
  const [subTab, setSubTab] = useState<"products" | "categories">("products");
  const [prodSearch, setProdSearch] = useState("");
  const [prodCatFilter, setProdCatFilter] = useState<string>("all");
  const [prodPage, setProdPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
  const [pColors, setPColors] = useState("Ivory White, Gold Vein");
  const [pFinishes, setPFinishes] = useState("High Gloss, Satin Matte");
  const [pApps, setPApps] = useState("Floor, Wall");
  const [pFeatures, setPFeatures] = useState("Water resistant, Rectified edge, Stain resistant");
  const [pSpecsText, setPSpecsText] = useState("Water Absorption: < 0.2%\nAbrasion: PEI Class IV");
  const [pShow360, setPShow360] = useState(true);
  const [pScene360, setPScene360] = useState("living-room");
  const [pActive, setPActive] = useState(true);
  const [pFeatured, setPFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  const authHeaders = { Authorization: `Bearer ${token}` };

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
      onUrl(data.url);
      setNotice("Image uploaded successfully.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const openNewCategory = () => {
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
        await apiFetch(`/api/admin/categories/${editingCat.id}`, {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Category "${catName}" updated.`);
      } else {
        await apiFetch("/api/admin/categories", {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Category "${catName}" created.`);
      }
      setCatFormOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save category.");
    }
  };

  const deleteCategory = async (c: Category) => {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/categories/${c.id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setNotice(`Category "${c.name}" deleted.`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete category.");
    }
  };

  const openNewProduct = () => {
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
    setProdFormOpen(true);
  };

  const openEditProduct = (p: Product) => {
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
    setProdFormOpen(true);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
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
    };

    try {
      if (editingProd) {
        await apiFetch(`/api/admin/products/${editingProd.id}`, {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Product "${pName}" updated.`);
      } else {
        await apiFetch("/api/admin/products", {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Product "${pName}" created.`);
      }
      setProdFormOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product.");
    }
  };

  const toggleProductFlag = async (p: Product, field: "isActive" | "show360View") => {
    setError(null);
    try {
      await apiFetch(`/api/admin/products/${p.id}/visibility`, {
        method: "PATCH",
        headers: authHeaders,
        body: JSON.stringify({ [field]: !p[field] }),
      });
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update visibility.");
    }
  };

  const softDeleteProduct = async (p: Product) => {
    if (!confirm(`Soft-delete "${p.name}" (${p.productCode})? It will no longer appear on the public showroom.`)) return;
    setError(null);
    try {
      await apiFetch(`/api/admin/products/${p.id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setNotice(`Product "${p.name}" soft-deleted.`);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product.");
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}
      {notice && (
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
            Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("categories")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
              subTab === "categories" ? "bg-navy-900 text-white" : "text-slate-600 hover:text-navy-900"
            }`}
          >
            Categories ({categories.length})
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

      {/* PRODUCTS TABLE */}
      {subTab === "products" && (() => {
        const term = prodSearch.trim().toLowerCase();
        const filteredProds = products.filter((p) => {
          const catOk = prodCatFilter === "all" || String(p.categoryId) === prodCatFilter;
          if (!catOk) return false;
          if (!term) return true;
          return (
            p.name.toLowerCase().includes(term) ||
            p.productCode.toLowerCase().includes(term) ||
            p.categoryName.toLowerCase().includes(term)
          );
        });
        const PAGE_SIZE = 25;
        const totalPages = Math.max(1, Math.ceil(filteredProds.length / PAGE_SIZE));
        const safePage = Math.min(prodPage, totalPages);
        const visibleProds = filteredProds.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

        return (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 bg-stone-50/70">
            <input
              type="search"
              value={prodSearch}
              onChange={(e) => { setProdSearch(e.target.value); setProdPage(1); }}
              placeholder="Filter tiles by name, SKU, or category..."
              className="flex-1 min-w-[220px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg"
            />
            <select
              value={prodCatFilter}
              onChange={(e) => { setProdCatFilter(e.target.value); setProdPage(1); }}
              className="px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg"
            >
              <option value="all">All Categories ({products.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name} ({c.productCount})
                </option>
              ))}
            </select>
            <span className="text-xs font-mono text-slate-500">
              {filteredProds.length} matching · Page {safePage}/{totalPages}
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
                  <th className="px-5 py-3.5 text-center">360° View</th>
                  <th className="px-5 py-3.5 text-center">Visibility</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {visibleProds.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.primaryImageUrl}
                          alt={p.name}
                          className="w-11 h-11 rounded-lg object-cover border border-stone-200 shrink-0"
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
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="px-5 py-3 border-t border-stone-200 flex items-center justify-between text-xs bg-stone-50">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setProdPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold disabled:opacity-40"
              >
                ← Previous
              </button>
              <span className="font-mono text-slate-600">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setProdPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </div>
        );
      })()}

      {/* CATEGORIES TABLE */}
      {subTab === "categories" && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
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
              <tbody className="divide-y divide-stone-100">
                {categories.map((c) => (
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CATEGORY MODAL */}
      {catFormOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form onSubmit={saveCategory} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-display text-2xl font-semibold text-navy-950">
              {editingCat ? `Edit Category: ${editingCat.name}` : "Create Tile Category"}
            </h3>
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
              <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
              <textarea
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={catImg}
                  disabled
                  readOnly
                  className="flex-1 px-3.5 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold cursor-pointer hover:bg-stone-200">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "..." : "Upload"}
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
            <div className="grid grid-cols-3 gap-3 items-center pt-1">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
                <input
                  type="number"
                  value={catOrder}
                  onChange={(e) => setCatOrder(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-medium mt-5">
                <input type="checkbox" checked={catActive} onChange={(e) => setCatActive(e.target.checked)} />
                Active
              </label>
              <label className="flex items-center gap-2 text-sm font-medium mt-5">
                <input type="checkbox" checked={catFeatured} onChange={(e) => setCatFeatured(e.target.checked)} />
                Featured
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
              <button type="button" onClick={() => setCatFormOpen(false)} className="px-4 py-2 text-sm text-slate-600">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-lg bg-navy-900 text-white text-xs font-bold uppercase tracking-wider">
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PRODUCT MODAL */}
      {prodFormOpen && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form onSubmit={saveProduct} className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="font-display text-2xl font-semibold text-navy-950">
              {editingProd ? `Edit Tile: ${editingProd.name}` : "Add New Showroom Tile"}
            </h3>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}
            {notice && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
                {notice}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Category *</label>
                <select
                  value={pCatId}
                  onChange={(e) => setPCatId(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Default 360° Scene</label>
                <select
                  value={pScene360}
                  onChange={(e) => setPScene360(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-white"
                >
                  <option value="living-room">Living Room</option>
                  <option value="kitchen">Kitchen &amp; Island</option>
                  <option value="bathroom">Spa Bathroom</option>
                  <option value="terrace">Outdoor Terrace</option>
                  <option value="garden">Garden Courtyard</option>
                  <option value="bedroom">Master Bedroom</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Primary Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={pImg}
                  disabled
                  readOnly
                  className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold cursor-pointer hover:bg-stone-200">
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

            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Short Description</label>
              <input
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Features (comma-separated)</label>
                <textarea rows={3} value={pFeatures} onChange={(e) => setPFeatures(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Technical Specs (Key: Value per line)</label>
                <textarea rows={3} value={pSpecsText} onChange={(e) => setPSpecsText(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono text-xs" />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={pShow360} onChange={(e) => setPShow360(e.target.checked)} />
                Show 360° Room View (default ON)
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={pActive} onChange={(e) => setPActive(e.target.checked)} />
                Active on Website
              </label>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={pFeatured} onChange={(e) => setPFeatured(e.target.checked)} />
                Featured on Home
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-stone-100">
              <button type="button" onClick={() => setProdFormOpen(false)} className="px-4 py-2 text-sm text-slate-600">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2.5 rounded-lg bg-navy-900 text-white text-xs font-bold uppercase tracking-wider">
                Save Tile Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
