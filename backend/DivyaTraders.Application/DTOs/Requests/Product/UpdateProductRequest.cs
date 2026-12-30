namespace DivyaTraders.Application.DTOs.Requests.Product;

public class UpdateProductRequest
{
    public int CategoryId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string ProductCode { get; set; } = string.Empty;
    public string ShortDescription { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string PrimaryImageUrl { get; set; } = string.Empty;
    public List<string>? GalleryImages { get; set; }
    public string Dimensions { get; set; } = "600 × 1200 mm";
    public string Thickness { get; set; } = "9.5 mm";
    public string CartonCoverage { get; set; } = "1.44 sq.m / 2 slabs";
    public string? Brand { get; set; }
    public string? BrochurePdfUrl { get; set; }
    public string? ExternalUrl { get; set; }
    public List<string>? Colors { get; set; }
    public List<string>? Finishes { get; set; }
    public Dictionary<string, string>? Specifications { get; set; }
    public List<string>? Features { get; set; }
    public List<string>? Applications { get; set; }
    public bool Show360View { get; set; } = true;
    public string DefaultScene360 { get; set; } = "living-room";
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; }
    public bool IsOutOfStock { get; set; }
}

public class UpdateProductVisibilityRequest
{
    public bool? IsActive { get; set; }
    public bool? Show360View { get; set; }
    public bool? IsFeatured { get; set; }
    public bool? IsOutOfStock { get; set; }
}
