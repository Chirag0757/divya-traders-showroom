using System.Text.Json;
using System.Text.RegularExpressions;
using DivyaTraders.Api.DTOs;
using DivyaTraders.Api.Models;

namespace DivyaTraders.Api.Services;

public static class ShowroomMapper
{
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    public static string Slugify(string input)
    {
        var lower = input.Trim().ToLowerInvariant();
        lower = Regex.Replace(lower, @"[^a-z0-9\s-]", "");
        lower = Regex.Replace(lower, @"\s+", "-");
        return Regex.Replace(lower, @"-+", "-").Trim('-');
    }

    public static List<string> ParseList(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<string>();
        try { return JsonSerializer.Deserialize<List<string>>(json, JsonOpts) ?? new List<string>(); }
        catch { return new List<string>(); }
    }

    public static Dictionary<string, string> ParseDict(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new Dictionary<string, string>();
        try { return JsonSerializer.Deserialize<Dictionary<string, string>>(json, JsonOpts) ?? new Dictionary<string, string>(); }
        catch { return new Dictionary<string, string>(); }
    }

    public static string Serialize<T>(T value) => JsonSerializer.Serialize(value, JsonOpts);

    public static CategoryDto ToDto(Category c, int productCount) => new(
        c.Id, c.Name, c.Slug, c.Description, c.ImageUrl, c.IsActive, c.IsFeatured, c.DisplayOrder, productCount
    );

    public static ProductDto ToDto(Product p) => new(
        p.Id,
        p.CategoryId,
        p.Category?.Name ?? string.Empty,
        p.Category?.Slug ?? string.Empty,
        p.Name,
        p.Slug,
        p.ProductCode,
        p.ShortDescription,
        p.Description,
        p.PrimaryImageUrl,
        ParseList(p.GalleryImagesJson),
        p.Dimensions,
        p.Thickness,
        p.CartonCoverage,
        ParseList(p.ColorsJson),
        ParseList(p.FinishesJson),
        ParseDict(p.SpecificationsJson),
        ParseList(p.FeaturesJson),
        ParseList(p.ApplicationsJson),
        p.Show360View,
        p.DefaultScene360,
        p.IsActive,
        p.IsFeatured,
        p.CreatedAtUtc,
        p.UpdatedAtUtc
    );

    public static PacardServiceDto ToDto(PacardService s) => new(
        s.Id,
        s.Title,
        s.Slug,
        s.ServiceCode,
        s.ServiceType,
        s.Summary,
        s.Description,
        ParseList(s.DeliverablesJson),
        s.ImageUrl,
        s.IsActive,
        s.DisplayOrder
    );

    public static SurfaceApplicationDto ToDto(SurfaceApplication s) => new(
        s.Id,
        s.Name,
        s.Slug,
        s.Tagline,
        s.Description,
        s.ImageUrl,
        ParseList(s.RecommendedSpecsJson),
        s.Scene360Id,
        s.IsActive,
        s.DisplayOrder
    );
}
