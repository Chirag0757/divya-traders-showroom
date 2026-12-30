import { cache } from "react";
import {
  clearServerApiCache,
  getServerCacheMap,
  getServerInflightMap,
  type CacheEntry,
} from "./server-cache";
import {
  fetchAchievements as rawFetchAchievements,
  fetchActiveBanners as rawFetchActiveBanners,
  fetchCatalogs as rawFetchCatalogs,
  fetchCategories as rawFetchCategories,
  fetchCategoriesPage as rawFetchCategoriesPage,
  fetchCategoryDetail as rawFetchCategoryDetail,
  fetchContentBlock as rawFetchContentBlock,
  fetchDivisionBySlug as rawFetchDivisionBySlug,
  fetchDivisionsTree as rawFetchDivisionsTree,
  fetchFeatures as rawFetchFeatures,
  fetchFeaturesPage as rawFetchFeaturesPage,
  fetchHomeShowroom as rawFetchHomeShowroom,
  fetchPacardServices as rawFetchPacardServices,
  fetchPacardServicesCount as rawFetchPacardServicesCount,
  fetchPacardServicesPage as rawFetchPacardServicesPage,
  fetchProductDetail as rawFetchProductDetail,
  fetchProducts as rawFetchProducts,
  fetchProductsPage as rawFetchProductsPage,
  fetchSurfaceDetail as rawFetchSurfaceDetail,
  fetchSurfaces as rawFetchSurfaces,
  fetchSurfacesPage as rawFetchSurfacesPage,
} from "./api";

const FRESH_TTL_MS = 30_000; // 30s instant memory hit
const STALE_TTL_MS = 5 * 60_000; // 5m serve-stale-while-revalidate
const MAX_CACHE_ENTRIES = 250;

export { clearServerApiCache };

async function cachedFetch<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const store = getServerCacheMap();
  const inflight = getServerInflightMap();
  const now = Date.now();
  const entry = store.get(key) as CacheEntry<T> | undefined;

  // Fresh cache hit — instant return (< 1ms)
  if (entry && now < entry.expiresAt) {
    return entry.value;
  }

  const startRefresh = (): Promise<T> => {
    const existing = inflight.get(key) as Promise<T> | undefined;
    if (existing) return existing;

    const promise = fetcher()
      .then((value) => {
        if (store.size >= MAX_CACHE_ENTRIES) {
          const oldestKey = store.keys().next().value;
          if (oldestKey) store.delete(oldestKey);
        }
        const ts = Date.now();
        store.set(key, {
          value,
          expiresAt: ts + FRESH_TTL_MS,
          staleUntil: ts + STALE_TTL_MS,
        });
        return value;
      })
      .finally(() => {
        inflight.delete(key);
      });

    inflight.set(key, promise);
    return promise;
  };

  // Stale-while-revalidate — return immediately, refresh quietly in background
  if (entry && now < entry.staleUntil) {
    void startRefresh().catch(() => {});
    return entry.value;
  }

  try {
    return await startRefresh();
  } catch (err) {
    // Graceful fallback to last known entry if backend blips
    if (entry) return entry.value;
    throw err;
  }
}

/**
 * Cross-request SWR-cached + per-request React.cache deduplicated server fetchers.
 * Eliminates repeated backend HTTP round-trips when navigating between showroom pages.
 */
export const fetchActiveBanners = cache(() =>
  cachedFetch("banners:active", rawFetchActiveBanners)
);

export const fetchAchievements = cache(() =>
  cachedFetch("achievements:active", rawFetchAchievements)
);

export const fetchPacardServicesCount = cache(() =>
  cachedFetch("services:count", rawFetchPacardServicesCount)
);

export const fetchHomeShowroom = cache(() =>
  cachedFetch("showroom:home", rawFetchHomeShowroom)
);

export const fetchDivisionsTree = cache(() =>
  cachedFetch("divisions:tree", rawFetchDivisionsTree)
);

export const fetchDivisionBySlug = cache((slug: string) =>
  cachedFetch(`division:${slug.toLowerCase()}`, () => rawFetchDivisionBySlug(slug))
);

export const fetchCategoriesPage = cache((pageNumber = 1, pageSize = 15, divisionSlug?: string) =>
  cachedFetch(`categories:p${pageNumber}:s${pageSize}:d${divisionSlug ?? ""}`, () =>
    rawFetchCategoriesPage(pageNumber, pageSize, divisionSlug)
  )
);

export const fetchCategories = cache(() =>
  cachedFetch("categories:all", rawFetchCategories)
);

export const fetchCategoryDetail = cache((slug: string, pageNumber = 1, pageSize = 15) =>
  cachedFetch(`category:${slug.toLowerCase()}:p${pageNumber}:s${pageSize}`, () =>
    rawFetchCategoryDetail(slug, pageNumber, pageSize)
  )
);

export const fetchProductDetail = cache((slug: string) =>
  cachedFetch(`product:${slug.toLowerCase()}`, () => rawFetchProductDetail(slug))
);

export const fetchProductsPage = cache((params?: {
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
}) => {
  const key = `products-page:${params?.pageNumber ?? 1}|${params?.pageSize ?? 15}|${params?.divisionSlug ?? ""}|${params?.categorySlug ?? ""}|${params?.brand ?? ""}|${params?.surface ?? ""}|${params?.finish ?? ""}|${params?.show360View ?? ""}|${params?.featured ?? ""}|${params?.q ?? ""}`;
  return cachedFetch(key, () => rawFetchProductsPage(params));
});

export const fetchProducts = cache((params?: {
  categorySlug?: string;
  surface?: string;
  featured?: boolean;
  q?: string;
}) => {
  const key = `products:${params?.categorySlug ?? ""}|${params?.surface ?? ""}|${params?.featured ?? ""}|${params?.q ?? ""}`;
  return cachedFetch(key, () => rawFetchProducts(params));
});

export const fetchSurfacesPage = cache((pageNumber = 1, pageSize = 10) =>
  cachedFetch(`surfaces:p${pageNumber}:s${pageSize}`, () =>
    rawFetchSurfacesPage(pageNumber, pageSize)
  )
);

export const fetchSurfaces = cache(() =>
  cachedFetch("surfaces:all", rawFetchSurfaces)
);

export const fetchSurfaceDetail = cache((slug: string, pageNumber = 1, pageSize = 10) =>
  cachedFetch(`surface:${slug.toLowerCase()}:p${pageNumber}:s${pageSize}`, () =>
    rawFetchSurfaceDetail(slug, pageNumber, pageSize)
  )
);

export const fetchPacardServicesPage = cache((pageNumber = 1, pageSize = 15) =>
  cachedFetch(`services:p${pageNumber}:s${pageSize}`, () =>
    rawFetchPacardServicesPage(pageNumber, pageSize)
  )
);

export const fetchPacardServices = cache(() =>
  cachedFetch("services:all", rawFetchPacardServices)
);

export const fetchFeaturesPage = cache((pageNumber = 1, pageSize = 15) =>
  cachedFetch(`features:p${pageNumber}:s${pageSize}`, () =>
    rawFetchFeaturesPage(pageNumber, pageSize)
  )
);

export const fetchFeatures = cache(() =>
  cachedFetch("features:all", rawFetchFeatures)
);

export const fetchCatalogs = cache(() =>
  cachedFetch("catalogs:all", rawFetchCatalogs)
);

export const fetchContentBlock = cache((blockKey: string) =>
  cachedFetch(`content:${blockKey.toLowerCase()}`, () => rawFetchContentBlock(blockKey))
);
