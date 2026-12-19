using System.ComponentModel.DataAnnotations;
using DivyaTraders.Domain.Common;

namespace DivyaTraders.Domain.Entities;

public class Category : IAuditableEntity
{
    public int Id { get; set; }
    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;
    [Required, MaxLength(140)]
    public string Slug { get; set; } = string.Empty;
    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<Product> Products { get; set; } = new List<Product>();
}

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
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAtUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class PacardService : IAuditableEntity
{
    public int Id { get; set; }
    [Required, MaxLength(160)]
    public string Title { get; set; } = string.Empty;
    [Required, MaxLength(180)]
    public string Slug { get; set; } = string.Empty;
    [Required, MaxLength(50)]
    public string ServiceCode { get; set; } = string.Empty;
    [MaxLength(80)]
    public string ServiceType { get; set; } = "Architectural & Trade";
    [MaxLength(400)]
    public string Summary { get; set; } = string.Empty;
    [MaxLength(2500)]
    public string Description { get; set; } = string.Empty;
    public string DeliverablesJson { get; set; } = "[]";
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class SurfaceApplication
{
    public int Id { get; set; }
    [Required, MaxLength(80)]
    public string Name { get; set; } = string.Empty;
    [Required, MaxLength(100)]
    public string Slug { get; set; } = string.Empty;
    [MaxLength(220)]
    public string Tagline { get; set; } = string.Empty;
    [MaxLength(2000)]
    public string Description { get; set; } = string.Empty;
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;
    public string RecommendedSpecsJson { get; set; } = "[]";
    [MaxLength(60)]
    public string Scene360Id { get; set; } = "living-room";
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class HeroBanner
{
    public int Id { get; set; }
    [Required, MaxLength(160)]
    public string Title { get; set; } = string.Empty;
    [MaxLength(160)]
    public string Subtitle { get; set; } = string.Empty;
    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;
    [MaxLength(60)]
    public string PrimaryCtaText { get; set; } = "Explore Collections";
    [MaxLength(200)]
    public string PrimaryCtaLink { get; set; } = "/collections";
    [MaxLength(60)]
    public string SecondaryCtaText { get; set; } = "Discover More";
    [MaxLength(200)]
    public string SecondaryCtaLink { get; set; } = "/about";
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public class AchievementStat
{
    public int Id { get; set; }
    [Required, MaxLength(100)]
    public string Label { get; set; } = string.Empty;
    public int NumericValue { get; set; }
    [MaxLength(30)]
    public string Suffix { get; set; } = "+";
    [MaxLength(240)]
    public string Description { get; set; } = string.Empty;
    [MaxLength(60)]
    public string IconName { get; set; } = "award";
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public class TileFeature
{
    public int Id { get; set; }
    [Required, MaxLength(100)]
    public string Title { get; set; } = string.Empty;
    [MaxLength(400)]
    public string Description { get; set; } = string.Empty;
    [MaxLength(160)]
    public string TechnicalNote { get; set; } = string.Empty;
    [MaxLength(60)]
    public string IconName { get; set; } = "shield";
    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public class SiteContentBlock
{
    public int Id { get; set; }
    [Required, MaxLength(80)]
    public string ContentKey { get; set; } = string.Empty;
    [Required, MaxLength(180)]
    public string Title { get; set; } = string.Empty;
    [MaxLength(300)]
    public string Subtitle { get; set; } = string.Empty;
    public string ContentJson { get; set; } = "{}";
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}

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

public class ProductInquiry : IAuditableEntity
{
    public int Id { get; set; }
    [Required, MaxLength(40)]
    public string ReferenceNumber { get; set; } = string.Empty;
    public int ProductId { get; set; }
    [MaxLength(160)]
    public string ProductNameSnapshot { get; set; } = string.Empty;
    [MaxLength(60)]
    public string ProductCodeSnapshot { get; set; } = string.Empty;
    [Required, MaxLength(40)]
    public string InquiryType { get; set; } = "Enquire About This Tile";
    [Required, MaxLength(120)]
    public string CustomerName { get; set; } = string.Empty;
    [Required, MaxLength(160)]
    public string CustomerEmail { get; set; } = string.Empty;
    [MaxLength(40)]
    public string CustomerPhone { get; set; } = string.Empty;
    [MaxLength(160)]
    public string CompanyName { get; set; } = string.Empty;
    [MaxLength(80)]
    public string ProjectType { get; set; } = "Residential";
    [MaxLength(60)]
    public string EstimatedAreaSqFt { get; set; } = string.Empty;
    [MaxLength(2000)]
    public string Message { get; set; } = string.Empty;
    [Required, MaxLength(30)]
    public string Status { get; set; } = "New";
    [MaxLength(1000)]
    public string AdminNotes { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class ContactRequest : IAuditableEntity
{
    public int Id { get; set; }
    [Required, MaxLength(40)]
    public string ReferenceNumber { get; set; } = string.Empty;
    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;
    [Required, MaxLength(160)]
    public string Email { get; set; } = string.Empty;
    [MaxLength(40)]
    public string Phone { get; set; } = string.Empty;
    [MaxLength(160)]
    public string Company { get; set; } = string.Empty;
    [Required, MaxLength(180)]
    public string Subject { get; set; } = string.Empty;
    [Required, MaxLength(2500)]
    public string Message { get; set; } = string.Empty;
    [Required, MaxLength(30)]
    public string Status { get; set; } = "New";
    [MaxLength(1000)]
    public string AdminNotes { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class AdminUser
{
    public int Id { get; set; }
    [Required, MaxLength(160)]
    public string Email { get; set; } = string.Empty;
    [Required, MaxLength(120)]
    public string FullName { get; set; } = string.Empty;
    [Required]
    public string PasswordHash { get; set; } = string.Empty;
    [Required]
    public string PasswordSalt { get; set; } = string.Empty;
    [MaxLength(40)]
    public string Role { get; set; } = "ShowroomAdmin";
    public bool IsActive { get; set; } = true;
    public int FailedLoginAttempts { get; set; }
    public DateTime? LockoutUntilUtc { get; set; }
    public DateTime? LastLoginUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class AdminOtpChallenge
{
    public int Id { get; set; }
    public int AdminUserId { get; set; }
    public AdminUser? AdminUser { get; set; }
    [Required, MaxLength(100)]
    public string ChallengeToken { get; set; } = string.Empty;
    [Required]
    public string OtpHash { get; set; } = string.Empty;
    [Required]
    public string OtpSalt { get; set; } = string.Empty;
    public DateTime ExpiresAtUtc { get; set; }
    public bool IsUsed { get; set; }
    public DateTime? UsedAtUtc { get; set; }
    public int AttemptCount { get; set; }
    public int MaxAttempts { get; set; } = 5;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    [MaxLength(64)]
    public string RequestIp { get; set; } = string.Empty;
}

public class AdminAuthAuditLog
{
    public int Id { get; set; }
    [MaxLength(160)]
    public string Email { get; set; } = string.Empty;
    [MaxLength(60)]
    public string EventType { get; set; } = string.Empty;
    [MaxLength(64)]
    public string IpAddress { get; set; } = string.Empty;
    [MaxLength(400)]
    public string Details { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}

public class EmailOutboxRecord
{
    public int Id { get; set; }
    [MaxLength(160)]
    public string RecipientEmail { get; set; } = string.Empty;
    [MaxLength(240)]
    public string Subject { get; set; } = string.Empty;
    public string BodyText { get; set; } = string.Empty;
    [MaxLength(60)]
    public string JobType { get; set; } = string.Empty;
    [MaxLength(30)]
    public string Status { get; set; } = "Queued";
    [MaxLength(500)]
    public string? ErrorMessage { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? ProcessedAtUtc { get; set; }
}
