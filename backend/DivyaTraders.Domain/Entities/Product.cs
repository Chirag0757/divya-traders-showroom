using System.ComponentModel.DataAnnotations;
using DivyaTraders.Domain.Common;

namespace DivyaTraders.Domain.Entities;

public class Product : IAuditableEntity, ISoftDeletable
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public Category? Category { get; set; }

    [Required, MaxLength(160)]
    public string Name { get; set; } = string.Empty;
    [Required, MaxLength(180)]
    public string Slug { get; set; } = string.Empty;
    [Required, MaxLength(60)]
    public string ProductCode { get; set; } = string.Empty;
    [MaxLength(400)]
    public string ShortDescription { get; set; } = string.Empty;
    [MaxLength(3000)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(500)]
    public string PrimaryImageUrl { get; set; } = string.Empty;
    public string GalleryImagesJson { get; set; } = "[]";

    [MaxLength(120)]
    public string Dimensions { get; set; } = "600 × 1200 mm";
    [MaxLength(60)]
    public string Thickness { get; set; } = "9.5 mm";
    [MaxLength(120)]
    public string CartonCoverage { get; set; } = "1.44 sq.m / 2 slabs";

    [MaxLength(100)]
    public string Brand { get; set; } = string.Empty;
    [MaxLength(500)]
    public string BrochurePdfUrl { get; set; } = string.Empty;
    [MaxLength(500)]
    public string ExternalUrl { get; set; } = string.Empty;

    public string ColorsJson { get; set; } = "[]";
    public string FinishesJson { get; set; } = "[]";
    public string SpecificationsJson { get; set; } = "{}";
    public string FeaturesJson { get; set; } = "[]";
    public string ApplicationsJson { get; set; } = "[]";

    public bool Show360View { get; set; } = true;
    [MaxLength(60)]
    public string DefaultScene360 { get; set; } = "living-room";

    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; }
    public bool IsOutOfStock { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAtUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}
