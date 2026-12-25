using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Responses.Category;
using DivyaTraders.Application.DTOs.Responses.Product;

namespace DivyaTraders.Application.DTOs.Responses.Surface;

public class SurfaceApplicationResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public List<string> RecommendedSpecs { get; set; } = new();
    public string Scene360Id { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
}

public class SurfaceDetailResponse
{
    public SurfaceApplicationResponse Surface { get; set; } = new();
    public PagedResponse<ProductResponse> Products { get; set; } = new();
    public List<CategoryResponse> RelatedCategories { get; set; } = new();
}
