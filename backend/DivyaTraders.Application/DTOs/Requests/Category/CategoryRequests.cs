using DivyaTraders.Application.Common;

namespace DivyaTraders.Application.DTOs.Requests.Category;

public class CreateCategoryRequest
{
    public int? BusinessDivisionId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class UpdateCategoryRequest
{
    public int? BusinessDivisionId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class GetCategoriesRequest : PaginationRequest
{
    public int? BusinessDivisionId { get; set; }
    public string? DivisionSlug { get; set; }
    public string? CategoryName { get; set; }
    public bool? IsActive { get; set; }
    public bool? IsFeatured { get; set; }
}
