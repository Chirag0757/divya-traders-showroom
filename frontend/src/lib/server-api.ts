import { cache } from "react";
import {
  fetchCatalogs as rawFetchCatalogs,
  fetchCategories as rawFetchCategories,
  fetchCategoryDetail as rawFetchCategoryDetail,
  fetchContentBlock as rawFetchContentBlock,
  fetchFeatures as rawFetchFeatures,
  fetchHomeShowroom as rawFetchHomeShowroom,
  fetchPacardServices as rawFetchPacardServices,
  fetchProductDetail as rawFetchProductDetail,
  fetchProducts as rawFetchProducts,
  fetchSurfaceDetail as rawFetchSurfaceDetail,
  fetchSurfaces as rawFetchSurfaces,
} from "./api";

/**
 * Per-request React.cache deduplicated server fetchers.
 * Prevents duplicate backend calls when generateMetadata and Page components
 * request the same resource during a single route render.
 */
export const fetchHomeShowroom = cache(rawFetchHomeShowroom);
export const fetchCategories = cache(rawFetchCategories);
export const fetchCategoryDetail = cache(rawFetchCategoryDetail);
export const fetchProductDetail = cache(rawFetchProductDetail);
export const fetchProducts = cache(rawFetchProducts);
export const fetchSurfaces = cache(rawFetchSurfaces);
export const fetchSurfaceDetail = cache(rawFetchSurfaceDetail);
export const fetchPacardServices = cache(rawFetchPacardServices);
export const fetchFeatures = cache(rawFetchFeatures);
export const fetchCatalogs = cache(rawFetchCatalogs);
export const fetchContentBlock = cache(rawFetchContentBlock);
