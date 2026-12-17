import type {
  CatalogDocument,
  Category,
  HomeShowroomPayload,
  PacardService,
  Product,
  SearchResultItem,
  SiteContentBlock,
  SurfaceApplication,
  TileFeature,
} from "./types";

const SERVER_API_BASE = process.env.BACKEND_URL || "http://127.0.0.1:5150";

function getBaseUrl() {
  return typeof window === "undefined" ? SERVER_API_BASE : "";
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getBaseUrl()}${path}`;
  const res = await fetch(url, {
    ...init,
    cache: init?.cache ?? "no-store",
    headers: {
      ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      if (err?.message) msg = err.message;
    } catch {
      // ignore non-json error body
    }
    throw new Error(msg);
  }
  return res.json() as Promise<T>;
}

export async function fetchHomeShowroom(): Promise<HomeShowroomPayload> {
  return apiFetch<HomeShowroomPayload>("/api/showroom/home");
}

export async function fetchCategories(): Promise<Category[]> {
  return apiFetch<Category[]>("/api/categories");
}

export async function fetchCategoryDetail(slug: string): Promise<{ category: Category; products: Product[] }> {
  return apiFetch<{ category: Category; products: Product[] }>(`/api/categories/${encodeURIComponent(slug)}`);
}

export async function fetchProducts(params?: { categorySlug?: string; surface?: string; q?: string }): Promise<Product[]> {
  const qs = new URLSearchParams();
  if (params?.categorySlug) qs.set("categorySlug", params.categorySlug);
  if (params?.surface) qs.set("surface", params.surface);
  if (params?.q) qs.set("q", params.q);
  const query = qs.toString();
  return apiFetch<Product[]>(`/api/products${query ? `?${query}` : ""}`);
}

export async function fetchProductDetail(slug: string): Promise<{
  product: Product;
  categoryTiles: Product[];
  visualizerTiles: Product[];
}> {
  return apiFetch(`/api/products/${encodeURIComponent(slug)}`);
}

export async function fetchSurfaces(): Promise<SurfaceApplication[]> {
  return apiFetch<SurfaceApplication[]>("/api/surfaces");
}

export async function fetchSurfaceDetail(slug: string): Promise<{
  surface: SurfaceApplication;
  products: Product[];
  relatedCategories: Category[];
}> {
  return apiFetch(`/api/surfaces/${encodeURIComponent(slug)}`);
}

export async function fetchPacardServices(): Promise<PacardService[]> {
  return apiFetch<PacardService[]>("/api/services");
}

export async function fetchFeatures(): Promise<TileFeature[]> {
  return apiFetch<TileFeature[]>("/api/features");
}

export async function fetchCatalogs(): Promise<CatalogDocument[]> {
  return apiFetch<CatalogDocument[]>("/api/catalogs");
}

export async function fetchContentBlock(key: string): Promise<SiteContentBlock> {
  return apiFetch<SiteContentBlock>(`/api/content/${encodeURIComponent(key)}`);
}

export async function searchShowroom(query: string): Promise<{ query: string; total: number; results: SearchResultItem[] }> {
  return apiFetch(`/api/search?q=${encodeURIComponent(query)}`);
}
