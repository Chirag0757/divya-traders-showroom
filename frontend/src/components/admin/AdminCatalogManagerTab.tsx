"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Box, Edit2, Eye, EyeOff, FileDown, Layers, Plus, Trash2, Upload, Zap } from "lucide-react";
import type { ApiResponse, BusinessDivision, Category, PagedResponse, Product } from "@/lib/types";
import { apiFetch } from "@/lib/api";
import { AdminModal } from "./AdminModal";
import { AdminPaginationBar } from "./AdminPaginationBar";
import { CustomSelect } from "@/components/CustomSelect";

interface AdminCatalogManagerTabProps {
  token: string;
  divisions: BusinessDivision[];
  categories: Category[];
  totalProductsCount: number;
  initialSubTab?: "divisions" | "categories" | "products";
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

const TEMPLATE_PRESETS: Record<
  string,
  {
    primary: string;
    secondary: string;
    tertiary: string;
    show360: boolean;
    specs: string;
  }
> = {
  tile: {
    primary: "Dimensions",
    secondary: "Thickness",
    tertiary: "Carton Coverage",
    show360: true,
    specs: "Water Absorption: < 0.2%\nAbrasion: PEI Class IV\nSlip Rating: R10",
  },
  "power-equipment": {
    primary: "Capacity / Rating",
    secondary: "Architecture / Config",
    tertiary: "Protection / Standards",
    show360: false,
    specs: "Voltage / Input: \nEfficiency: \nEnclosure / IP: IP55\nCertifications: BIS & CE\nCommunication: RS485 / Ethernet / OCPP",
  },
  "generic-trade": {
    primary: "Key Specification",
    secondary: "Configuration",
    tertiary: "Standard / Pack",
    show360: false,
    specs: "Material / Build: \nStandard: \nWarranty: ",
  },
};

export function AdminCatalogManagerTab({
  token,
  divisions,
  categories,
  totalProductsCount,
  initialSubTab = "products",
  onRefresh,
}: AdminCatalogManagerTabProps) {
  const [subTab, setSubTab] = useState<"divisions" | "categories" | "products">(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Server-side Divisions state
  const [divSearch, setDivSearch] = useState("");
  const [debouncedDivSearch, setDebouncedDivSearch] = useState("");
  const [divPage, setDivPage] = useState(1);
  const [divPageSize, setDivPageSize] = useState(10);
  const [divLoading, setDivLoading] = useState(false);
  const [divPaged, setDivPaged] = useState<PagedResponse<BusinessDivision>>(() => EMPTY_PAGED(10));

  // Server-side Products state
  const [prodSearch, setProdSearch] = useState("");
  const [debouncedProdSearch, setDebouncedProdSearch] = useState("");
  const [prodDivFilter, setProdDivFilter] = useState<string>("all");
  const [prodCatFilter, setProdCatFilter] = useState<string>("all");
  const [prodStockFilter, setProdStockFilter] = useState<string>("all");
  const [prodPage, setProdPage] = useState(1);
  const [prodPageSize, setProdPageSize] = useState(10);
  const [prodLoading, setProdLoading] = useState(false);
  const [prodPaged, setProdPaged] = useState<PagedResponse<Product>>(() => EMPTY_PAGED(10));

  // Server-side Categories state
  const [catSearch, setCatSearch] = useState("");
  const [debouncedCatSearch, setDebouncedCatSearch] = useState("");
  const [catDivFilter, setCatDivFilter] = useState<string>("all");
  const [catPage, setCatPage] = useState(1);
  const [catPageSize, setCatPageSize] = useState(10);
  const [catLoading, setCatLoading] = useState(false);
  const [catPaged, setCatPaged] = useState<PagedResponse<Category>>(() => EMPTY_PAGED(10));

  // Division Form State
  const [editingDiv, setEditingDiv] = useState<BusinessDivision | null>(null);
  const [divFormOpen, setDivFormOpen] = useState(false);
  const [divName, setDivName] = useState("");
  const [divSlug, setDivSlug] = useState("");
  const [divTagline, setDivTagline] = useState("");
  const [divDesc, setDivDesc] = useState("");
  const [divImg, setDivImg] = useState("/images/services/ups-systems.jpg");
  const [divIcon, setDivIcon] = useState("layers");
  const [divTemplate, setDivTemplate] = useState("generic-trade");
  const [divShow360, setDivShow360] = useState(false);
  const [divSpec1, setDivSpec1] = useState("Key Specification");
  const [divSpec2, setDivSpec2] = useState("Configuration");
  const [divSpec3, setDivSpec3] = useState("Standard / Pack");
  const [divActive, setDivActive] = useState(true);
  const [divFeatured, setDivFeatured] = useState(true);
  const [divOrder, setDivOrder] = useState(1);

  // Category Form State
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [catDivId, setCatDivId] = useState<number>(divisions[0]?.id || 0);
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
  const [pBrand, setPBrand] = useState("");
  const [pBrochurePdf, setPBrochurePdf] = useState("");
  const [pExternalUrl, setPExternalUrl] = useState("");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pImg, setPImg] = useState("/images/tiles/marble-calacatta.jpg");
  const [pGallery, setPGallery] = useState("");
  const [pDims, setPDims] = useState("600 × 1200 mm");
  const [pThick, setPThick] = useState("9.5 mm");
  const [pCarton, setPCarton] = useState("1.44 sq.m / 2 slabs");
  const [pColors, setPColors] = useState("");
  const [pFinishes, setPFinishes] = useState("");
  const [pApps, setPApps] = useState("");
  const [pFeatures, setPFeatures] = useState("");
  const [pSpecsText, setPSpecsText] = useState("");
  const [pShow360, setPShow360] = useState(true);
  const [pScene360, setPScene360] = useState("living-room");
  const [pActive, setPActive] = useState(true);
  const [pFeatured, setPFeatured] = useState(false);
  const [pOutOfStock, setPOutOfStock] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const authHeaders: Record<string, string> = useMemo(() => {
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }, [token]);

  const selectedProductCategory = useMemo(
    () => categories.find((c) => c.id === pCatId) ?? null,
    [categories, pCatId]
  );
  const pTemplate = selectedProductCategory?.productTemplateType || "tile";
  const isTileProduct = pTemplate === "tile";
  const specLabel1 = selectedProductCategory?.primarySpecLabel || (isTileProduct ? "Dimensions" : "Capacity / Rating");
  const specLabel2 = selectedProductCategory?.secondarySpecLabel || (isTileProduct ? "Thickness" : "Architecture / Config");
  const specLabel3 = selectedProductCategory?.tertiarySpecLabel || (isTileProduct ? "Carton Coverage" : "Protection / Standards");

  const filteredProdCategories = useMemo(() => {
    if (prodDivFilter === "all") return categories;
    return categories.filter((c) => String(c.businessDivisionId ?? "") === prodDivFilter);
  }, [categories, prodDivFilter]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedDivSearch(divSearch), 250);
    return () => clearTimeout(t);
  }, [divSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedProdSearch(prodSearch), 250);
    return () => clearTimeout(t);
  }, [prodSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedCatSearch(catSearch), 250);
    return () => clearTimeout(t);
  }, [catSearch]);

  const loadDivisions = useCallback(async () => {
    setDivLoading(true);
    try {
      const params = new URLSearchParams({
        pageNumber: String(divPage),
        pageSize: String(divPageSize),
        sortBy: "DisplayOrder",
        sortDirection: "ASC",
      });
      if (debouncedDivSearch.trim()) params.set("search", debouncedDivSearch.trim());

      const res = await apiFetch<ApiResponse<PagedResponse<BusinessDivision>>>(`/api/divisions?${params}`, {
        headers: authHeaders,
      });
      setDivPaged(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load business divisions.");
    } finally {
      setDivLoading(false);
    }
  }, [authHeaders, divPage, divPageSize, debouncedDivSearch]);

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
      if (prodDivFilter !== "all") params.set("businessDivisionId", prodDivFilter);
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
  }, [authHeaders, prodPage, prodPageSize, debouncedProdSearch, prodDivFilter, prodCatFilter, prodStockFilter]);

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
      if (catDivFilter !== "all") params.set("businessDivisionId", catDivFilter);

      const res = await apiFetch<ApiResponse<PagedResponse<Category>>>(`/api/categories?${params}`, {
        headers: authHeaders,
      });
      setCatPaged(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories.");
    } finally {
      setCatLoading(false);
    }
  }, [authHeaders, catPage, catPageSize, debouncedCatSearch, catDivFilter]);

  useEffect(() => {
    if (subTab === "divisions") void loadDivisions();
  }, [subTab, loadDivisions]);

  useEffect(() => {
    if (subTab === "products") void loadProducts();
  }, [subTab, loadProducts]);

  useEffect(() => {
    if (subTab === "categories") void loadCategories();
  }, [subTab, loadCategories]);

  const uploadFile = async (file: File, folder: string, onUrl: (url: string) => void) => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/uploads?folder=${encodeURIComponent(folder)}`, {
        method: "POST",
        headers: authHeaders,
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
        setNotice(`File uploaded & compressed (${origKb} KB → ${compKb} KB, -${payload.savedPercent}%).`);
      } else {
        setNotice("File uploaded successfully.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  // ==================== DIVISION CRUD ====================
  const openNewDivision = () => {
    setError(null);
    setNotice(null);
    setEditingDiv(null);
    setDivName("");
    setDivSlug("");
    setDivTagline("");
    setDivDesc("");
    setDivImg("/images/services/ups-systems.jpg");
    setDivIcon("zap");
    setDivTemplate("generic-trade");
    setDivShow360(false);
    setDivSpec1("Key Specification");
    setDivSpec2("Configuration");
    setDivSpec3("Standard / Pack");
    setDivActive(true);
    setDivFeatured(true);
    setDivOrder(divisions.length + 1);
    setDivFormOpen(true);
  };

  const openEditDivision = (d: BusinessDivision) => {
    setError(null);
    setNotice(null);
    setEditingDiv(d);
    setDivName(d.name);
    setDivSlug(d.slug);
    setDivTagline(d.tagline);
    setDivDesc(d.description);
    setDivImg(d.imageUrl);
    setDivIcon(d.iconName || "layers");
    setDivTemplate(d.productTemplateType || "generic-trade");
    setDivShow360(d.show360ByDefault);
    setDivSpec1(d.primarySpecLabel);
    setDivSpec2(d.secondarySpecLabel);
    setDivSpec3(d.tertiarySpecLabel);
    setDivActive(d.isActive);
    setDivFeatured(d.isFeatured);
    setDivOrder(d.displayOrder);
    setDivFormOpen(true);
  };

  const saveDivision = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSaving(true);
    try {
      const payload = {
        name: divName,
        slug: divSlug || null,
        tagline: divTagline,
        description: divDesc,
        imageUrl: divImg,
        iconName: divIcon,
        productTemplateType: divTemplate,
        show360ByDefault: divShow360,
        primarySpecLabel: divSpec1,
        secondarySpecLabel: divSpec2,
        tertiarySpecLabel: divSpec3,
        isActive: divActive,
        isFeatured: divFeatured,
        displayOrder: Number(divOrder),
      };
      if (editingDiv) {
        await apiFetch(`/api/divisions/${editingDiv.id}`, {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Division "${divName}" updated.`);
      } else {
        await apiFetch("/api/divisions", {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify(payload),
        });
        setNotice(`Division "${divName}" created.`);
      }
      setDivFormOpen(false);
      await Promise.all([loadDivisions(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save division.");
    } finally {
      setSaving(false);
    }
  };

  const deleteDivision = async (d: BusinessDivision) => {
    if (!confirm(`Delete business division "${d.name}"?`)) return;
    setError(null);
    try {
      await apiFetch(`/api/divisions/${d.id}`, { method: "DELETE", headers: authHeaders });
      setNotice(`Division "${d.name}" deleted.`);
      await Promise.all([loadDivisions(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete division.");
    }
  };

  // ==================== CATEGORY CRUD ====================
  const openNewCategory = () => {
    setError(null);
    setNotice(null);
    setEditingCat(null);
    setCatDivId(divisions[0]?.id || 0);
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
    setCatDivId(c.businessDivisionId || divisions[0]?.id || 0);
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
        businessDivisionId: catDivId > 0 ? catDivId : null,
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
    try {
      await apiFetch(`/api/categories/${c.id}`, { method: "DELETE", headers: authHeaders });
      setNotice(`Category "${c.name}" deleted.`);
      await Promise.all([loadCategories(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete category.");
    }
  };

  // ==================== PRODUCT CRUD ====================
  const openNewProduct = () => {
    const defaultCat = categories[0];
    const tmpl = defaultCat?.productTemplateType || "tile";
    const preset = TEMPLATE_PRESETS[tmpl] || TEMPLATE_PRESETS["generic-trade"];
    setError(null);
    setNotice(null);
    setEditingProd(null);
    setPCatId(defaultCat?.id || 1);
    setPName("");
    setPCode(`${tmpl === "tile" ? "DT" : "PW"}-${Math.floor(100 + Math.random() * 899)}`);
    setPBrand("");
    setPBrochurePdf("");
    setPExternalUrl("");
    setPShortDesc("");
    setPDesc("");
    setPImg(tmpl === "tile" ? "/images/tiles/marble-calacatta.jpg" : "/images/services/ups-systems.jpg");
    setPGallery("");
    setPDims(tmpl === "tile" ? "600 × 1200 mm" : "");
    setPThick(tmpl === "tile" ? "9.5 mm" : "");
    setPCarton(tmpl === "tile" ? "1.44 sq.m / 2 slabs" : "");
    setPColors("");
    setPFinishes("");
    setPApps("");
    setPFeatures("");
    setPSpecsText(preset.specs);
    setPShow360(preset.show360);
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
    setPBrand(p.brand || "");
    setPBrochurePdf(p.brochurePdfUrl || "");
    setPExternalUrl(p.externalUrl || "");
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
      v.split(",").map((s) => s.trim()).filter(Boolean);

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
      brand: pBrand,
      brochurePdfUrl: pBrochurePdf,
      externalUrl: pExternalUrl,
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
    if (!confirm(`Soft-delete "${p.name}" (${p.productCode})?`)) return;
    setError(null);
    try {
      await apiFetch(`/api/products/${p.id}`, { method: "DELETE", headers: authHeaders });
      setNotice(`Product "${p.name}" soft-deleted.`);
      await Promise.all([loadProducts(), onRefresh()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product.");
    }
  };

  const prodBadgeCount = prodPaged.totalRecords || totalProductsCount;

  return (
    <div className="space-y-6">
      {error && !prodFormOpen && !catFormOpen && !divFormOpen && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}
      {notice && !prodFormOpen && !catFormOpen && !divFormOpen && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap rounded-xl bg-white border border-stone-200 p-1 gap-0.5">
          <button
            type="button"
            onClick={() => setSubTab("divisions")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
              subTab === "divisions" ? "bg-navy-900 text-white" : "text-slate-600 hover:text-navy-900"
            }`}
          >
            Divisions ({divPaged.totalRecords || divisions.length})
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
          <button
            type="button"
            onClick={() => setSubTab("products")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
              subTab === "products" ? "bg-navy-900 text-white" : "text-slate-600 hover:text-navy-900"
            }`}
          >
            Products ({prodBadgeCount})
          </button>
        </div>

        <button
          type="button"
          onClick={
            subTab === "divisions"
              ? openNewDivision
              : subTab === "categories"
              ? openNewCategory
              : openNewProduct
          }
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {subTab === "divisions"
            ? "Add Business Division"
            : subTab === "categories"
            ? "Add New Category"
            : "Add New Product"}
        </button>
      </div>

      {/* DIVISIONS TABLE */}
      {subTab === "divisions" && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 bg-stone-50/70">
            <input
              type="search"
              value={divSearch}
              onChange={(e) => {
                setDivSearch(e.target.value);
                setDivPage(1);
              }}
              placeholder="Search business divisions..."
              className="flex-1 min-w-[220px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg"
            />
            <span className="text-xs text-slate-500">
              Controls the top-level items inside the Navbar Collections mega-menu.
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-slate-500 border-b border-stone-200">
                <tr>
                  <th className="px-5 py-3.5">Division</th>
                  <th className="px-5 py-3.5">Template</th>
                  <th className="px-5 py-3.5 text-center">Categories</th>
                  <th className="px-5 py-3.5 text-center">Products</th>
                  <th className="px-5 py-3.5 text-center">Order</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-stone-100 ${divLoading ? "opacity-60" : ""}`}>
                {divPaged.items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-slate-500 text-sm">
                      {divLoading ? "Loading divisions..." : "No business divisions found."}
                    </td>
                  </tr>
                ) : (
                  divPaged.items.map((d) => (
                    <tr key={d.id} className="hover:bg-stone-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-navy-900 text-gold-400 flex items-center justify-center shrink-0">
                            {d.iconName === "zap" ? <Zap className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="font-semibold text-navy-950">{d.name}</p>
                            <p className="text-xs font-mono text-slate-400">/divisions/{d.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-xs font-semibold text-navy-900">
                          {d.productTemplateType}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center font-semibold text-navy-900">{d.categoryCount}</td>
                      <td className="px-5 py-3.5 text-center font-semibold text-navy-900">{d.productCount}</td>
                      <td className="px-5 py-3.5 text-center text-slate-600">{d.displayOrder}</td>
                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            d.isActive ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-slate-600"
                          }`}
                        >
                          {d.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button type="button" onClick={() => openEditDivision(d)} className="p-2 rounded-lg text-navy-900 hover:bg-stone-100">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => deleteDivision(d)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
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
            pageNumber={divPaged.pageNumber}
            pageSize={divPageSize}
            totalRecords={divPaged.totalRecords}
            totalPages={divPaged.totalPages}
            hasPreviousPage={divPaged.hasPreviousPage}
            hasNextPage={divPaged.hasNextPage}
            loading={divLoading}
            onPageChange={setDivPage}
            onPageSizeChange={(size) => {
              setDivPageSize(size);
              setDivPage(1);
            }}
          />
        </div>
      )}

      {/* PRODUCTS TABLE */}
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
              placeholder="Search products by name, SKU, brand, category..."
              className="flex-1 min-w-[220px] px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg"
            />
            <CustomSelect
              ariaLabel="Filter by division"
              value={prodDivFilter}
              onChange={(val) => {
                setProdDivFilter(val);
                setProdCatFilter("all");
                setProdPage(1);
              }}
              options={[
                { value: "all", label: "All Divisions" },
                ...divisions.map((d) => ({ value: String(d.id), label: d.name })),
              ]}
              className="min-w-[180px]"
            />
            <CustomSelect
              ariaLabel="Filter by category"
              value={prodCatFilter}
              onChange={(val) => {
                setProdCatFilter(val);
                setProdPage(1);
              }}
              options={[
                { value: "all", label: "All Categories" },
                ...filteredProdCategories.map((c) => ({ value: String(c.id), label: `${c.name} (${c.productCount})` })),
              ]}
              className="min-w-[190px]"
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
              className="min-w-[145px]"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-slate-500 border-b border-stone-200">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">SKU / Brand</th>
                  <th className="px-5 py-3.5">Division / Category</th>
                  <th className="px-5 py-3.5">Primary Spec</th>
                  <th className="px-5 py-3.5 text-center">Stock</th>
                  <th className="px-5 py-3.5 text-center">360°</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-stone-100 ${prodLoading ? "opacity-60" : ""}`}>
                {prodPaged.items.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-10 text-center text-slate-500 text-sm">
                      {prodLoading ? "Loading products..." : "No matching products found."}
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
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs text-slate-700">{p.productCode}</p>
                        {p.brand && <p className="text-[11px] font-semibold text-gold-600">{p.brand}</p>}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs font-semibold text-navy-900">{p.businessDivisionName || "—"}</p>
                        <p className="text-xs text-slate-600">{p.categoryName}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">{p.dimensions || "—"}</td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => toggleProductFlag(p, "isOutOfStock")}
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                            p.isOutOfStock ? "bg-rose-100 text-rose-700" : "bg-emerald-50 text-emerald-700 border border-emerald-200"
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
                        <button type="button" onClick={() => openEditProduct(p)} className="p-2 rounded-lg text-navy-900 hover:bg-stone-100">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => softDeleteProduct(p)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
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

      {/* CATEGORIES TABLE */}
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
            <CustomSelect
              ariaLabel="Filter categories by division"
              value={catDivFilter}
              onChange={(val) => {
                setCatDivFilter(val);
                setCatPage(1);
              }}
              options={[
                { value: "all", label: "All Divisions" },
                ...divisions.map((d) => ({ value: String(d.id), label: d.name })),
              ]}
              className="min-w-[200px]"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase tracking-wider text-slate-500 border-b border-stone-200">
                <tr>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Division</th>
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
                    <td colSpan={7} className="px-5 py-10 text-center text-slate-500 text-sm">
                      {catLoading ? "Loading categories..." : "No matching categories found."}
                    </td>
                  </tr>
                ) : (
                  catPaged.items.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img src={c.imageUrl} alt={c.name} className="w-11 h-11 rounded-lg object-cover border border-stone-200 shrink-0" />
                          <div>
                            <p className="font-semibold text-navy-950">{c.name}</p>
                            <p className="text-xs text-slate-500 line-clamp-1 max-w-xs">{c.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-gold-50 border border-gold-300/70 text-xs font-semibold text-navy-900">
                          {c.businessDivisionName || "Unassigned"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{c.slug}</td>
                      <td className="px-5 py-3.5 text-center font-semibold text-navy-900">{c.productCount}</td>
                      <td className="px-5 py-3.5 text-center text-slate-600">{c.displayOrder}</td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${c.isActive ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-slate-600"}`}>
                          {c.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button type="button" onClick={() => openEditCategory(c)} className="p-2 rounded-lg text-navy-900 hover:bg-stone-100">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button type="button" onClick={() => deleteCategory(c)} className="p-2 rounded-lg text-red-600 hover:bg-red-50">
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

      {/* DIVISION MODAL */}
      {divFormOpen && (
        <AdminModal
          title={editingDiv ? `Edit Division: ${editingDiv.name}` : "Create Business Division"}
          onClose={() => setDivFormOpen(false)}
          onSubmit={saveDivision}
          submitLabel="Save Division"
          maxWidthClass="max-w-4xl"
          error={error}
          notice={notice}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Division Name *</label>
              <input required value={divName} onChange={(e) => setDivName(e.target.value)} placeholder="e.g. Power & Energy Solutions" className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Slug (optional)</label>
              <input value={divSlug} onChange={(e) => setDivSlug(e.target.value)} placeholder="auto-generated" className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg font-mono" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Product Template *</label>
              <CustomSelect
                ariaLabel="Product Template"
                value={divTemplate}
                onChange={(val) => {
                  setDivTemplate(val);
                  const preset = TEMPLATE_PRESETS[val] || TEMPLATE_PRESETS["generic-trade"];
                  setDivSpec1(preset.primary);
                  setDivSpec2(preset.secondary);
                  setDivSpec3(preset.tertiary);
                  setDivShow360(preset.show360);
                }}
                options={[
                  { value: "tile", label: "Tile Showroom (360° & 9 Standards)" },
                  { value: "power-equipment", label: "Power Equipment (Brand & Datasheet)" },
                  { value: "generic-trade", label: "Generic Trade Product" },
                ]}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Top Spec Label 1</label>
              <input value={divSpec1} onChange={(e) => setDivSpec1(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Top Spec Label 2</label>
              <input value={divSpec2} onChange={(e) => setDivSpec2(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Top Spec Label 3</label>
              <input value={divSpec3} onChange={(e) => setDivSpec3(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Icon</label>
              <CustomSelect
                ariaLabel="Division Icon"
                value={divIcon}
                onChange={setDivIcon}
                options={[
                  { value: "layers", label: "Layers (Tiles / Surfaces)" },
                  { value: "zap", label: "Zap (Power / Energy)" },
                  { value: "briefcase", label: "Briefcase (General Trade)" },
                ]}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
              <input type="number" value={divOrder} onChange={(e) => setDivOrder(Number(e.target.value))} className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div className="flex flex-wrap items-center gap-4 pb-2">
              <label className="flex items-center gap-1.5 text-xs font-medium"><input type="checkbox" checked={divActive} onChange={(e) => setDivActive(e.target.checked)} /> Active</label>
              <label className="flex items-center gap-1.5 text-xs font-medium"><input type="checkbox" checked={divFeatured} onChange={(e) => setDivFeatured(e.target.checked)} /> Featured</label>
              <label className="flex items-center gap-1.5 text-xs font-medium"><input type="checkbox" checked={divShow360} onChange={(e) => setDivShow360(e.target.checked)} /> 360° Default</label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Cover Image Upload</label>
              <div className="flex gap-2">
                <input value={divImg} disabled readOnly className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed" />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold cursor-pointer hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, "divisions", setDivImg); e.target.value = ""; }} />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Tagline</label>
              <input value={divTagline} onChange={(e) => setDivTagline(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea rows={3} value={divDesc} onChange={(e) => setDivDesc(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}

      {/* CATEGORY MODAL */}
      {catFormOpen && (
        <AdminModal
          title={editingCat ? `Edit Category: ${editingCat.name}` : "Create Category"}
          onClose={() => setCatFormOpen(false)}
          onSubmit={saveCategory}
          submitLabel="Save Category"
          maxWidthClass="max-w-4xl"
          error={error}
          notice={notice}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Business Division *</label>
              <CustomSelect
                ariaLabel="Business Division"
                value={String(catDivId)}
                onChange={(val) => setCatDivId(Number(val))}
                options={divisions.map((d) => ({ value: String(d.id), label: d.name }))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Category Name *</label>
              <input required value={catName} onChange={(e) => setCatName(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Slug (optional)</label>
              <input value={catSlug} onChange={(e) => setCatSlug(e.target.value)} placeholder="auto-generated" className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg font-mono" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Image URL or Upload</label>
              <div className="flex gap-2">
                <input value={catImg} disabled readOnly className="flex-1 px-3.5 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed" />
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold cursor-pointer hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, "categories", setCatImg); e.target.value = ""; }} />
                </label>
              </div>
            </div>
            <div className="flex items-center gap-4 pb-2">
              <input type="number" value={catOrder} onChange={(e) => setCatOrder(Number(e.target.value))} title="Display order" className="w-20 px-2.5 py-1.5 text-sm border border-stone-300 rounded-lg" />
              <label className="flex items-center gap-1.5 text-xs font-medium"><input type="checkbox" checked={catActive} onChange={(e) => setCatActive(e.target.checked)} /> Active</label>
              <label className="flex items-center gap-1.5 text-xs font-medium"><input type="checkbox" checked={catFeatured} onChange={(e) => setCatFeatured(e.target.checked)} /> Featured</label>
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea rows={3} value={catDesc} onChange={(e) => setCatDesc(e.target.value)} className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}

      {/* PRODUCT MODAL (Template-Aware for Tiles, Power Equipment & Generic Trade) */}
      {prodFormOpen && (
        <AdminModal
          title={editingProd ? `Edit Product: ${editingProd.name}` : "Add New Product"}
          onClose={() => setProdFormOpen(false)}
          onSubmit={saveProduct}
          submitLabel="Save Product"
          maxWidthClass="max-w-5xl"
          error={error}
          notice={notice}
          submitting={saving}
        >
          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Product Name *</label>
              <input required value={pName} onChange={(e) => setPName(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Product Code (SKU) *</label>
              <input required value={pCode} onChange={(e) => setPCode(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Brand (e.g. ABB, HBL, E-FUEL)</label>
              <input value={pBrand} onChange={(e) => setPBrand(e.target.value)} placeholder="Optional" className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          {/* Row 2: Category + Image + PDF Brochure */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Category *</label>
              <CustomSelect
                ariaLabel="Category"
                value={String(pCatId)}
                onChange={(val) => {
                  const nextId = Number(val);
                  setPCatId(nextId);
                  const cat = categories.find((c) => c.id === nextId);
                  if (!editingProd && cat?.productTemplateType) {
                    setPShow360(cat.productTemplateType === "tile");
                  }
                }}
                options={categories.map((c) => ({
                  value: String(c.id),
                  label: c.businessDivisionName ? `${c.name} (${c.businessDivisionName})` : c.name,
                }))}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Primary Image Upload</label>
              <div className="flex gap-2">
                <input value={pImg} disabled readOnly className="flex-1 min-w-0 px-3 py-2 text-xs border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed" />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold cursor-pointer hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> Image
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, "products", setPImg); e.target.value = ""; }} />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Datasheet / Brochure PDF</label>
              <div className="flex gap-2">
                <input value={pBrochurePdf} onChange={(e) => setPBrochurePdf(e.target.value)} placeholder="Optional PDF URL" className="flex-1 min-w-0 px-3 py-2 text-xs border border-stone-300 rounded-lg" />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold cursor-pointer hover:bg-stone-200 shrink-0">
                  <FileDown className="w-3.5 h-3.5" /> PDF
                  <input type="file" accept="application/pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f, "brochures", setPBrochurePdf); e.target.value = ""; }} />
                </label>
              </div>
            </div>
          </div>

          {/* Row 3: Dynamic 3-Card Labels based on Division */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">{specLabel1}</label>
              <input value={pDims} onChange={(e) => setPDims(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">{specLabel2}</label>
              <input value={pThick} onChange={(e) => setPThick(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">{specLabel3}</label>
              <input value={pCarton} onChange={(e) => setPCarton(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          {/* Row 4 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">{isTileProduct ? "Colors (comma-separated)" : "Options / Finishes (comma-separated)"}</label>
              <input value={pColors} onChange={(e) => setPColors(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">{isTileProduct ? "Finishes (comma-separated)" : "Models / Variants (comma-separated)"}</label>
              <input value={pFinishes} onChange={(e) => setPFinishes(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Applications (comma-separated)</label>
              <input value={pApps} onChange={(e) => setPApps(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          {/* Row 5 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Key Features (comma-separated)</label>
              <textarea rows={4} value={pFeatures} onChange={(e) => setPFeatures(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-navy-900">Technical Specs (Key: Value)</label>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setPSpecsText(TEMPLATE_PRESETS["power-equipment"].specs)} className="text-[10px] font-bold text-gold-600 hover:underline">Power</button>
                  <span className="text-slate-300">|</span>
                  <button type="button" onClick={() => setPSpecsText(TEMPLATE_PRESETS.tile.specs)} className="text-[10px] font-bold text-navy-900 hover:underline">Tile</button>
                </div>
              </div>
              <textarea rows={4} value={pSpecsText} onChange={(e) => setPSpecsText(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono text-xs" />
            </div>
            <div className="flex flex-col justify-center gap-2.5 p-3.5 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Availability &amp; Visibility</span>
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
              <label className="flex items-center gap-2 text-xs font-medium text-navy-900">
                <input type="checkbox" checked={pShow360} onChange={(e) => setPShow360(e.target.checked)} />
                Show 360° Room View
              </label>
              {pShow360 && (
                <CustomSelect
                  size="sm"
                  ariaLabel="Default 360° Scene"
                  value={pScene360}
                  onChange={setPScene360}
                  options={[
                    { value: "living-room", label: "Living Room" },
                    { value: "kitchen", label: "Kitchen" },
                    { value: "bathroom", label: "Bathroom" },
                    { value: "terrace", label: "Terrace" },
                    { value: "garden", label: "Garden" },
                    { value: "bedroom", label: "Bedroom" },
                  ]}
                  className="w-full"
                />
              )}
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-stone-200">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Short Description</label>
              <textarea rows={3} value={pShortDesc} onChange={(e) => setPShortDesc(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Full Description</label>
              <textarea rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  );
}
