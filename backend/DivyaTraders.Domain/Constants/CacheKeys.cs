namespace DivyaTraders.Domain.Constants;

public static class Roles
{
    public const string ShowroomAdmin = "ShowroomAdmin";
}

public static class CacheKeys
{
    public const string HomeShowroom = "divyatraders:showroom:home";
    public const string CategoriesAll = "divyatraders:categories:all";
    public const string CategoriesActive = "divyatraders:categories:active";
    public const string ProductsPrefix = "divyatraders:products";
    public const string CatalogsPrefix = "divyatraders:catalogs";
    public const string ServicesPrefix = "divyatraders:services";
    public const string SurfacesAll = "divyatraders:surfaces:active";
    public const string FeaturesAll = "divyatraders:features:active";
    public const string AchievementsAll = "divyatraders:achievements:active";
    public const string ContentPrefix = "divyatraders:content";
    public const string DashboardStats = "divyatraders:admin:dashboard";

    public static string CategoryBySlug(string slug) => $"divyatraders:categories:slug:{slug.ToLowerInvariant()}";
    public static string ProductById(int id) => $"{ProductsPrefix}:id:{id}";
    public static string ProductBySlug(string slug) => $"{ProductsPrefix}:slug:{slug.ToLowerInvariant()}";
    public static string ProductsListVersion => $"{ProductsPrefix}:version";
    public static string CategoriesListVersion => "divyatraders:categories:version";
    public static string SurfacesListVersion => "divyatraders:surfaces:version";
    public static string CatalogsListVersion => $"{CatalogsPrefix}:version";
    public static string ServicesListVersion => $"{ServicesPrefix}:version";
    public static string CatalogById(int id) => $"{CatalogsPrefix}:id:{id}";
    public static string ServiceBySlug(string slug) => $"{ServicesPrefix}:slug:{slug.ToLowerInvariant()}";
    public static string ServiceById(int id) => $"{ServicesPrefix}:id:{id}";
    public static string ContentByKey(string key) => $"{ContentPrefix}:{key.ToLowerInvariant()}";
    public static string SurfaceBySlug(string slug) => $"divyatraders:surfaces:slug:{slug.ToLowerInvariant()}";
}

public static class AllowedSortFields
{
    public static readonly HashSet<string> Product = new(StringComparer.OrdinalIgnoreCase)
    {
        "Id", "Name", "ProductCode", "CategoryId", "Dimensions", "IsActive", "IsFeatured", "CreatedAtUtc", "UpdatedAtUtc"
    };

    public static readonly HashSet<string> Category = new(StringComparer.OrdinalIgnoreCase)
    {
        "Id", "Name", "Slug", "DisplayOrder", "IsActive", "IsFeatured", "CreatedAtUtc", "UpdatedAtUtc"
    };

    public static readonly HashSet<string> Catalog = new(StringComparer.OrdinalIgnoreCase)
    {
        "Id", "Title", "Edition", "CategoryTag", "PageCount", "DisplayOrder", "IsActive", "CreatedAtUtc"
    };

    public static readonly HashSet<string> PacardService = new(StringComparer.OrdinalIgnoreCase)
    {
        "Id", "Title", "ServiceCode", "ServiceType", "DisplayOrder", "IsActive", "CreatedAtUtc", "UpdatedAtUtc"
    };

    public static readonly HashSet<string> ProductInquiry = new(StringComparer.OrdinalIgnoreCase)
    {
        "Id", "ReferenceNumber", "CustomerName", "ProductNameSnapshot", "Status", "CreatedAtUtc", "UpdatedAtUtc"
    };

    public static readonly HashSet<string> ContactRequest = new(StringComparer.OrdinalIgnoreCase)
    {
        "Id", "ReferenceNumber", "Name", "Subject", "Status", "CreatedAtUtc", "UpdatedAtUtc"
    };
}
