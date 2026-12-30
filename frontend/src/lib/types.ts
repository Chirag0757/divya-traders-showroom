export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PagedResponse<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface BusinessDivision {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  imageUrl: string;
  iconName: string;
  productTemplateType: "tile" | "power-equipment" | "generic-trade" | string;
  show360ByDefault: boolean;
  primarySpecLabel: string;
  secondarySpecLabel: string;
  tertiarySpecLabel: string;
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  categoryCount: number;
  productCount: number;
}

export interface BusinessDivisionTree extends BusinessDivision {
  categories: Category[];
}

export interface Category {
  id: number;
  businessDivisionId?: number | null;
  businessDivisionName?: string;
  businessDivisionSlug?: string;
  productTemplateType?: "tile" | "power-equipment" | "generic-trade" | string;
  primarySpecLabel?: string;
  secondarySpecLabel?: string;
  tertiarySpecLabel?: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
  productCount: number;
}

export interface Product {
  id: number;
  categoryId: number;
  businessDivisionId?: number | null;
  businessDivisionName?: string;
  businessDivisionSlug?: string;
  productTemplateType?: "tile" | "power-equipment" | "generic-trade" | string;
  primarySpecLabel?: string;
  secondarySpecLabel?: string;
  tertiarySpecLabel?: string;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  productCode: string;
  brand?: string;
  brochurePdfUrl?: string;
  externalUrl?: string;
  shortDescription: string;
  description: string;
  primaryImageUrl: string;
  galleryImages: string[];
  dimensions: string;
  thickness: string;
  cartonCoverage: string;
  colors: string[];
  finishes: string[];
  specifications: Record<string, string>;
  features: string[];
  applications: string[];
  show360View: boolean;
  defaultScene360: string;
  isActive: boolean;
  isFeatured: boolean;
  isOutOfStock: boolean;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface PacardService {
  id: number;
  title: string;
  slug: string;
  serviceCode: string;
  serviceType: string;
  summary: string;
  description: string;
  deliverables: string[];
  imageUrl: string;
  isActive: boolean;
  displayOrder: number;
}

export interface SurfaceApplication {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  imageUrl: string;
  recommendedSpecs: string[];
  scene360Id: string;
  isActive: boolean;
  displayOrder: number;
}

export interface HeroBanner {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  displayOrder: number;
  isActive: boolean;
}

export interface AchievementStat {
  id: number;
  label: string;
  numericValue: number;
  suffix: string;
  description: string;
  iconName: string;
  displayOrder: number;
  isActive: boolean;
}

export interface TileFeature {
  id: number;
  title: string;
  description: string;
  technicalNote: string;
  iconName: string;
  displayOrder: number;
  isActive: boolean;
}

export interface SiteContentBlock {
  id: number;
  contentKey: string;
  title: string;
  subtitle: string;
  contentJson: string;
  updatedAtUtc: string;
}

export interface CatalogDocument {
  id: number;
  title: string;
  edition: string;
  description: string;
  categoryTag: string;
  fileUrl: string;
  coverImageUrl: string;
  pageCount: number;
  fileSizeLabel: string;
  isActive: boolean;
  displayOrder: number;
}

export interface SearchResultItem {
  itemType: "Product" | "PACARD Service";
  id: number;
  title: string;
  subtitle: string;
  code: string;
  slug: string;
  imageUrl: string;
  categoryOrType: string;
  targetUrl: string;
}

export interface HomeShowroomPayload {
  banners: HeroBanner[];
  companyIntro: SiteContentBlock | null;
  achievements: AchievementStat[];
  features: TileFeature[];
  surfaces: SurfaceApplication[];
  featuredCategories: Category[];
  featuredProducts: Product[];
}

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  activeCategories: number;
  totalDivisions?: number;
  activeDivisions?: number;
  totalProductInquiries: number;
  newProductInquiries: number;
  totalContactRequests: number;
  newContactRequests: number;
  monthlyInquiryStats: { month: string; productInquiries: number; contactRequests: number }[];
  inquiriesByProduct: { productName: string; productCode: string; count: number }[];
  topInquiredProducts: {
    productId: number;
    productName: string;
    productCode: string;
    categoryName: string;
    inquiryCount: number;
    sampleRequests: number;
  }[];
}
