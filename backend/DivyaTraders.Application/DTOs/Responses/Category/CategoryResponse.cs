using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Responses.Product;

namespace DivyaTraders.Application.DTOs.Responses.Category;

public class CategoryResponse
{
    public int Id { get; set; }
    public int? BusinessDivisionId { get; set; }
    public string BusinessDivisionName { get; set; } = string.Empty;
    public string BusinessDivisionSlug { get; set; } = string.Empty;
    public string ProductTemplateType { get; set; } = "tile";
    public string PrimarySpecLabel { get; set; } = "Dimensions";
    public string SecondarySpecLabel { get; set; } = "Thickness";
    public string TertiarySpecLabel { get; set; } = "Carton Coverage";
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public bool IsFeatured { get; set; }
    public int DisplayOrder { get; set; }
    public int ProductCount { get; set; }
}

public class CategoryDetailResponse
{
    public CategoryResponse Category { get; set; } = new();
    public PagedResponse<ProductResponse> Products { get; set; } = new();
    public List<string> AvailableFinishes { get; set; } = new();
    public List<string> AvailableApplications { get; set; } = new();
    public List<string> AvailableBrands { get; set; } = new();
}
