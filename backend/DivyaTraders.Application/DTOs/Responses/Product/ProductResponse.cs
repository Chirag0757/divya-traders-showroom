namespace DivyaTraders.Application.DTOs.Responses.Product;

public class ProductResponse
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public int? BusinessDivisionId { get; set; }
    public string BusinessDivisionName { get; set; } = string.Empty;
    public string BusinessDivisionSlug { get; set; } = string.Empty;
    public string ProductTemplateType { get; set; } = "tile";
    public string PrimarySpecLabel { get; set; } = "Dimensions";
    public string SecondarySpecLabel { get; set; } = "Thickness";
    public string TertiarySpecLabel { get; set; } = "Carton Coverage";
    public string CategoryName { get; set; } = string.Empty;
    public string CategorySlug { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string ProductCode { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string BrochurePdfUrl { get; set; } = string.Empty;
    public string ExternalUrl { get; set; } = string.Empty;
    public string ShortDescription { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string PrimaryImageUrl { get; set; } = string.Empty;
    public List<string> GalleryImages { get; set; } = new();
    public string Dimensions { get; set; } = string.Empty;
    public string Thickness { get; set; } = string.Empty;
    public string CartonCoverage { get; set; } = string.Empty;
    public List<string> Colors { get; set; } = new();
    public List<string> Finishes { get; set; } = new();
    public Dictionary<string, string> Specifications { get; set; } = new();
    public List<string> Features { get; set; } = new();
    public List<string> Applications { get; set; } = new();
    public bool Show360View { get; set; }
    public string DefaultScene360 { get; set; } = "living-room";
    public bool IsActive { get; set; }
    public bool IsFeatured { get; set; }
    public bool IsOutOfStock { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
}

public class ProductListResponse
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string ProductCode { get; set; } = string.Empty;
    public string ShortDescription { get; set; } = string.Empty;
    public string PrimaryImageUrl { get; set; } = string.Empty;
    public string Dimensions { get; set; } = string.Empty;
    public bool Show360View { get; set; }
    public bool IsActive { get; set; }
    public bool IsFeatured { get; set; }
    public bool IsOutOfStock { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
}

public class ProductDetailResponse
{
    public ProductResponse Product { get; set; } = new();
    public int CategoryTileCount { get; set; }
    public List<ProductResponse> CategoryTiles { get; set; } = new();
    public List<ProductResponse> VisualizerTiles { get; set; } = new();
}
