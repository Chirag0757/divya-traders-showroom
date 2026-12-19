using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

public class CatalogDocument
{
    public int Id { get; set; }
    [Required, MaxLength(160)]
    public string Title { get; set; } = string.Empty;
    [MaxLength(60)]
    public string Edition { get; set; } = "2026 Edition";
    [MaxLength(600)]
    public string Description { get; set; } = string.Empty;
    [MaxLength(80)]
    public string CategoryTag { get; set; } = "Full Collection";
    [MaxLength(500)]
    public string FileUrl { get; set; } = string.Empty;
    [MaxLength(500)]
    public string CoverImageUrl { get; set; } = string.Empty;
    public int PageCount { get; set; } = 24;
    [MaxLength(40)]
    public string FileSizeLabel { get; set; } = "4.2 MB PDF";
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
