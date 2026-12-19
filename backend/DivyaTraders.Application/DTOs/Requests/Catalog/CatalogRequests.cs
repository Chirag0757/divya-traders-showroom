using DivyaTraders.Application.Common;

namespace DivyaTraders.Application.DTOs.Requests.Catalog;

public class CreateCatalogRequest
{
    public string Title { get; set; } = string.Empty;
    public string Edition { get; set; } = "2026 Edition";
    public string Description { get; set; } = string.Empty;
    public string CategoryTag { get; set; } = "Full Collection";
    public string FileUrl { get; set; } = string.Empty;
    public string CoverImageUrl { get; set; } = string.Empty;
    public int PageCount { get; set; } = 24;
    public string FileSizeLabel { get; set; } = "4.2 MB PDF";
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class UpdateCatalogRequest
{
    public string Title { get; set; } = string.Empty;
    public string Edition { get; set; } = "2026 Edition";
    public string Description { get; set; } = string.Empty;
    public string CategoryTag { get; set; } = "Full Collection";
    public string FileUrl { get; set; } = string.Empty;
    public string CoverImageUrl { get; set; } = string.Empty;
    public int PageCount { get; set; } = 24;
    public string FileSizeLabel { get; set; } = "4.2 MB PDF";
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class GetCatalogsRequest : PaginationRequest
{
    public string? CategoryTag { get; set; }
    public string? Edition { get; set; }
    public bool? IsActive { get; set; }
}
