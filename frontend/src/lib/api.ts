import type {
  AchievementStat,
  ApiResponse,
  BusinessDivision,
  BusinessDivisionTree,
  CatalogDocument,
  Category,
  HeroBanner,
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

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getBaseUrl()}${path}`;
  const timeoutMs = typeof window === "undefined" ? 12000 : 15000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...init,
      signal: init?.signal ?? controller.signal,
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
      throw new ApiError(msg, res.status);
    }
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiError("Request timed out while loading showroom data.", 504);
    }
    throw new ApiError(
      err instanceof Error ? err.message : "Unable to reach showroom server.",
      503
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function apiFetchData<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch<ApiResponse<T>>(path, init);
  return res.data;
}

export async function fetchHomeShowroom(): Promise<HomeShowroomPayload> {
  return apiFetchData<HomeShowroomPayload>("/api/showroom/home");
}

export async function fetchDivisionsTree(): Promise<BusinessDivisionTree[]> {
  return apiFetchData<BusinessDivisionTree[]>("/api/divisions/tree");
}

export async function fetchDivisionBySlug(slug: string): Promise<BusinessDivisionTree> {
  return apiFetchData<BusinessDivisionTree>(`/api/divisions/slug/${encodeURIComponent(slug)}`);
}

export async function fetchDivisionsPage(
  pageNumber = 1,
  pageSize = 50
): Promise<PagedResponse<BusinessDivision>> {
  const qs = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
    isActive: "true",
    sortBy: "DisplayOrder",
    sortDirection: "ASC",
  });
  return apiFetchData<PagedResponse<BusinessDivision>>(`/api/divisions?${qs}`);
}

export async function fetchCategoriesPage(
  pageNumber = 1,
  pageSize = 15,
  divisionSlug?: string
): Promise<PagedResponse<Category>> {
  const qs = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
    isActive: "true",
    sortBy: "DisplayOrder",
    sortDirection: "ASC",
  });
  if (divisionSlug && divisionSlug !== "all") {
    qs.set("divisionSlug", divisionSlug);
  }
  return apiFetchData<PagedResponse<Category>>(`/api/categories?${qs}`);
}

export async function fetchCategories(): Promise<Category[]> {
  const page = await fetchCategoriesPage(1, 100);
  return page.items;
}

export async function fetchCategoryDetail(
  slug: string,
  pageNumber = 1,
  pageSize = 15
): Promise<{
  category: Category;
  products: PagedResponse<Product>;
  availableFinishes: string[];
  availableApplications: string[];
  availableBrands: string[];
}> {
  const qs = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
  });
  return apiFetchData(
    `/api/categories/slug/${encodeURIComponent(slug)}?${qs}`
  );
}

export async function fetchProductsPage(params?: {
  pageNumber?: number;
  pageSize?: number;
  divisionSlug?: string;
  categorySlug?: string;
  brand?: string;
  surface?: string;
  finish?: string;
  show360View?: boolean;
  featured?: boolean;
  q?: string;
  sortBy?: string;
  sortDirection?: "ASC" | "DESC";
}): Promise<PagedResponse<Product>> {
  const qs = new URLSearchParams({
    pageNumber: String(params?.pageNumber ?? 1),
    pageSize: String(params?.pageSize ?? 15),
    isActive: "true",
    sortBy: params?.sortBy ?? "Id",
    sortDirection: params?.sortDirection ?? "ASC",
  });
  if (params?.divisionSlug && params.divisionSlug !== "all") {
    qs.set("divisionSlug", params.divisionSlug);
  }
  if (params?.categorySlug && params.categorySlug !== "all") {
    qs.set("categorySlug", params.categorySlug);
  }
  if (params?.brand && params.brand !== "all") {
    qs.set("brand", params.brand);
  }
  if (params?.surface && params.surface !== "all") {
    qs.set("surface", params.surface);
  }
  if (params?.finish && params.finish !== "all") {
    qs.set("finish", params.finish);
  }
  if (params?.show360View !== undefined) {
    qs.set("show360View", String(params.show360View));
  }
  if (params?.featured !== undefined) {
    qs.set("isFeatured", String(params.featured));
  }
  if (params?.q?.trim()) {
    qs.set("search", params.q.trim());
  }
  return apiFetchData<PagedResponse<Product>>(`/api/products?${qs}`);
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

export async function fetchActiveBanners(): Promise<HeroBanner[]> {
  const page = await apiFetchData<PagedResponse<HeroBanner>>(
    "/api/showroom/banners?pageNumber=1&pageSize=20&isActive=true&sortDirection=ASC"
  );
  return page.items.filter((b) => b.isActive);
}

export async function fetchAchievements(): Promise<AchievementStat[]> {
  const page = await apiFetchData<PagedResponse<AchievementStat>>(
    "/api/showroom/achievements?pageNumber=1&pageSize=20&isActive=true&sortDirection=ASC"
  );
  return page.items.filter((a) => a.isActive);
}

export async function fetchPacardServicesCount(): Promise<number> {
  const page = await apiFetchData<PagedResponse<PacardService>>(
    "/api/services?pageNumber=1&pageSize=1&isActive=true"
  );
  return page.totalRecords;
}

export async function fetchProductDetail(slug: string): Promise<{
  product: Product;
  categoryTileCount: number;
  categoryTiles: Product[];
  visualizerTiles: Product[];
}> {
  return apiFetchData(`/api/products/slug/${encodeURIComponent(slug)}`);
}

export async function fetchSurfacesPage(
  pageNumber = 1,
  pageSize = 10
): Promise<PagedResponse<SurfaceApplication>> {
  const qs = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
    isActive: "true",
    sortDirection: "ASC",
  });
  return apiFetchData<PagedResponse<SurfaceApplication>>(`/api/showroom/surfaces?${qs}`);
}

export async function fetchSurfaces(): Promise<SurfaceApplication[]> {
  const page = await fetchSurfacesPage(1, 100);
  return page.items;
}

export async function fetchSurfaceDetail(
  slug: string,
  pageNumber = 1,
  pageSize = 10
): Promise<{
  surface: SurfaceApplication;
  products: PagedResponse<Product>;
  relatedCategories: Category[];
}> {
  const qs = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
  });
  return apiFetchData(`/api/showroom/surfaces/${encodeURIComponent(slug)}?${qs}`);
}

export async function fetchPacardServicesPage(
  pageNumber = 1,
  pageSize = 15
): Promise<PagedResponse<PacardService>> {
  const qs = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
    isActive: "true",
    sortBy: "DisplayOrder",
    sortDirection: "ASC",
  });
  return apiFetchData<PagedResponse<PacardService>>(`/api/services?${qs}`);
}

export async function fetchPacardServices(): Promise<PacardService[]> {
  const page = await fetchPacardServicesPage(1, 100);
  return page.items;
}

export async function fetchFeaturesPage(
  pageNumber = 1,
  pageSize = 15
): Promise<PagedResponse<TileFeature>> {
  const qs = new URLSearchParams({
    pageNumber: String(pageNumber),
    pageSize: String(pageSize),
    isActive: "true",
    sortDirection: "ASC",
  });
  return apiFetchData<PagedResponse<TileFeature>>(`/api/showroom/features?${qs}`);
}

export async function fetchFeatures(): Promise<TileFeature[]> {
  const page = await fetchFeaturesPage(1, 100);
  return page.items;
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
