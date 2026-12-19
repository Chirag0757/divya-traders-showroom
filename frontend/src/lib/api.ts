import type {
  ApiResponse,
  CatalogDocument,
  Category,
  HomeShowroomPayload,
  PacardService,
  PagedResponse,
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

export async function apiFetchData<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch<ApiResponse<T>>(path, init);
  return res.data;
}

export async function fetchHomeShowroom(): Promise<HomeShowroomPayload> {
  return apiFetchData<HomeShowroomPayload>("/api/showroom/home");
}

export async function fetchCategories(): Promise<Category[]> {
  const page = await apiFetchData<PagedResponse<Category>>(
    "/api/categories?pageNumber=1&pageSize=100&isActive=true&sortBy=DisplayOrder&sortDirection=ASC"
  );
  return page.items;
}

export async function fetchCategoryDetail(slug: string): Promise<{ category: Category; products: Product[] }> {
  return apiFetchData<{ category: Category; products: Product[] }>(
    `/api/categories/slug/${encodeURIComponent(slug)}`
  );
}

export async function fetchProducts(params?: {
  categorySlug?: string;
  surface?: string;
  featured?: boolean;
  q?: string;
}): Promise<Product[]> {
  const buildQs = (pageNumber: number) => {
    const qs = new URLSearchParams({
      pageNumber: String(pageNumber),
      pageSize: "100",
      isActive: "true",
      sortBy: "Id",
      sortDirection: "ASC",
    });
    if (params?.categorySlug) qs.set("categorySlug", params.categorySlug);
    if (params?.surface) qs.set("surface", params.surface);
    if (params?.featured !== undefined) qs.set("isFeatured", String(params.featured));
    if (params?.q) qs.set("search", params.q);
    return qs.toString();
  };

  const first = await apiFetchData<PagedResponse<Product>>(`/api/products?${buildQs(1)}`);
  if (first.totalPages <= 1) return first.items;

  const rest = await Promise.all(
    Array.from({ length: first.totalPages - 1 }, (_, i) =>
      apiFetchData<PagedResponse<Product>>(`/api/products?${buildQs(i + 2)}`)
    )
  );
  return [...first.items, ...rest.flatMap((p) => p.items)];
}

export async function fetchProductDetail(slug: string): Promise<{
  product: Product;
  categoryTiles: Product[];
  visualizerTiles: Product[];
}> {
  return apiFetchData(`/api/products/slug/${encodeURIComponent(slug)}`);
}

export async function fetchSurfaces(): Promise<SurfaceApplication[]> {
  const page = await apiFetchData<PagedResponse<SurfaceApplication>>(
    "/api/showroom/surfaces?pageNumber=1&pageSize=100&sortDirection=ASC"
  );
  return page.items.filter((s) => s.isActive);
}

export async function fetchSurfaceDetail(slug: string): Promise<{
  surface: SurfaceApplication;
  products: Product[];
  relatedCategories: Category[];
}> {
  return apiFetchData(`/api/showroom/surfaces/${encodeURIComponent(slug)}`);
}

export async function fetchPacardServices(): Promise<PacardService[]> {
  const page = await apiFetchData<PagedResponse<PacardService>>(
    "/api/services?pageNumber=1&pageSize=100&isActive=true&sortBy=DisplayOrder&sortDirection=ASC"
  );
  return page.items;
}

export async function fetchFeatures(): Promise<TileFeature[]> {
  const page = await apiFetchData<PagedResponse<TileFeature>>(
    "/api/showroom/features?pageNumber=1&pageSize=100&sortDirection=ASC"
  );
  return page.items.filter((f) => f.isActive);
}

export async function fetchCatalogs(): Promise<CatalogDocument[]> {
  const page = await apiFetchData<PagedResponse<CatalogDocument>>(
    "/api/catalogs?pageNumber=1&pageSize=100&isActive=true&sortBy=DisplayOrder&sortDirection=ASC"
  );
  return page.items;
}

export async function fetchContentBlock(key: string): Promise<SiteContentBlock> {
  return apiFetchData<SiteContentBlock>(`/api/showroom/content/${encodeURIComponent(key)}`);
}

export async function searchShowroom(query: string): Promise<{ query: string; total: number; results: SearchResultItem[] }> {
  return apiFetchData(`/api/showroom/search?q=${encodeURIComponent(query)}`);
}
