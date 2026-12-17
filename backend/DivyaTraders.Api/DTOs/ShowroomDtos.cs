using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Api.DTOs;

public record CategoryDto(
    int Id,
    string Name,
    string Slug,
    string Description,
    string ImageUrl,
    bool IsActive,
    bool IsFeatured,
    int DisplayOrder,
    int ProductCount
);

public record CategoryUpsertRequest(
    [Required, MaxLength(120)] string Name,
    [MaxLength(140)] string? Slug,
    [MaxLength(1000)] string Description,
    [MaxLength(500)] string ImageUrl,
    bool IsActive,
    bool IsFeatured,
    int DisplayOrder
);

public record ProductDto(
    int Id,
    int CategoryId,
    string CategoryName,
    string CategorySlug,
    string Name,
    string Slug,
    string ProductCode,
    string ShortDescription,
    string Description,
    string PrimaryImageUrl,
    List<string> GalleryImages,
    string Dimensions,
    string Thickness,
    string CartonCoverage,
    List<string> Colors,
    List<string> Finishes,
    Dictionary<string, string> Specifications,
    List<string> Features,
    List<string> Applications,
    bool Show360View,
    string DefaultScene360,
    bool IsActive,
    bool IsFeatured,
    DateTime CreatedAtUtc,
    DateTime UpdatedAtUtc
);

public record ProductUpsertRequest(
    int CategoryId,
    [Required, MaxLength(160)] string Name,
    [MaxLength(180)] string? Slug,
    [Required, MaxLength(60)] string ProductCode,
    [MaxLength(400)] string ShortDescription,
    [MaxLength(3000)] string Description,
    [MaxLength(500)] string PrimaryImageUrl,
    List<string>? GalleryImages,
    [MaxLength(120)] string Dimensions,
    [MaxLength(60)] string Thickness,
    [MaxLength(120)] string CartonCoverage,
    List<string>? Colors,
    List<string>? Finishes,
    Dictionary<string, string>? Specifications,
    List<string>? Features,
    List<string>? Applications,
    bool Show360View,
    [MaxLength(60)] string DefaultScene360,
    bool IsActive,
    bool IsFeatured
);

public record PacardServiceDto(
    int Id,
    string Title,
    string Slug,
    string ServiceCode,
    string ServiceType,
    string Summary,
    string Description,
    List<string> Deliverables,
    string ImageUrl,
    bool IsActive,
    int DisplayOrder
);

public record PacardServiceUpsertRequest(
    [Required, MaxLength(160)] string Title,
    [MaxLength(180)] string? Slug,
    [Required, MaxLength(50)] string ServiceCode,
    [MaxLength(80)] string ServiceType,
    [MaxLength(400)] string Summary,
    [MaxLength(2500)] string Description,
    List<string>? Deliverables,
    [MaxLength(500)] string ImageUrl,
    bool IsActive,
    int DisplayOrder
);

public record SearchResultItemDto(
    string ItemType, // "Product" | "PACARD Service"
    int Id,
    string Title,
    string Subtitle,
    string Code,
    string Slug,
    string ImageUrl,
    string CategoryOrType,
    string TargetUrl
);

public record SurfaceApplicationDto(
    int Id,
    string Name,
    string Slug,
    string Tagline,
    string Description,
    string ImageUrl,
    List<string> RecommendedSpecs,
    string Scene360Id,
    bool IsActive,
    int DisplayOrder
);

public record SurfaceUpsertRequest(
    [Required, MaxLength(80)] string Name,
    [MaxLength(100)] string? Slug,
    [MaxLength(220)] string Tagline,
    [MaxLength(2000)] string Description,
    [MaxLength(500)] string ImageUrl,
    List<string>? RecommendedSpecs,
    [MaxLength(60)] string Scene360Id,
    bool IsActive,
    int DisplayOrder
);

public record ProductInquiryCreateRequest(
    int ProductId,
    [Required, MaxLength(40)] string InquiryType,
    [Required, MaxLength(120)] string CustomerName,
    [Required, EmailAddress, MaxLength(160)] string CustomerEmail,
    [MaxLength(40)] string CustomerPhone,
    [MaxLength(160)] string CompanyName,
    [MaxLength(80)] string ProjectType,
    [MaxLength(60)] string EstimatedAreaSqFt,
    [MaxLength(2000)] string Message
);

public record ContactRequestCreateRequest(
    [Required, MaxLength(120)] string Name,
    [Required, EmailAddress, MaxLength(160)] string Email,
    [MaxLength(40)] string Phone,
    [MaxLength(160)] string Company,
    [Required, MaxLength(180)] string Subject,
    [Required, MaxLength(2500)] string Message
);

public record StatusUpdateRequest(
    [Required, MaxLength(30)] string Status,
    [MaxLength(1000)] string? AdminNotes
);

public record AdminLoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record AdminDirectLoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record AdminVerifyOtpRequest(
    [Required] string ChallengeToken,
    [Required, StringLength(6, MinimumLength = 6)] string Otp
);

public record AdminResendOtpRequest(
    [Required] string ChallengeToken
);

public record AdminLoginChallengeResponse(
    bool RequiresOtp,
    string ChallengeToken,
    int ExpiresInSeconds,
    string MaskedEmail,
    string Message
);

public record AdminAuthSuccessResponse(
    string Token,
    DateTime ExpiresAtUtc,
    string Email,
    string FullName,
    string Role
);

public record DashboardStatsDto(
    int TotalProducts,
    int ActiveProducts,
    int TotalCategories,
    int ActiveCategories,
    int TotalProductInquiries,
    int NewProductInquiries,
    int TotalContactRequests,
    int NewContactRequests,
    List<MonthlyStatPoint> MonthlyInquiryStats,
    List<ProductChartPoint> InquiriesByProduct,
    List<TopProductPoint> TopInquiredProducts
);

public record MonthlyStatPoint(string Month, int ProductInquiries, int ContactRequests);
public record ProductChartPoint(string ProductName, string ProductCode, int Count);
public record TopProductPoint(int ProductId, string ProductName, string ProductCode, string CategoryName, int InquiryCount, int SampleRequests);
