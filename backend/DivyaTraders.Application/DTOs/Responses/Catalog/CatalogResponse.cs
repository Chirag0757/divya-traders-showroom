namespace DivyaTraders.Application.DTOs.Responses.Catalog;

public class CatalogResponse
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Edition { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string CategoryTag { get; set; } = string.Empty;
    public string FileUrl { get; set; } = string.Empty;
    public string CoverImageUrl { get; set; } = string.Empty;
    public int PageCount { get; set; }
    public string FileSizeLabel { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
    public DateTime CreatedAtUtc { get; set; }
}
