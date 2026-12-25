namespace DivyaTraders.Application.DTOs.Requests.Surface;

public class CreateSurfaceRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string Tagline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public List<string>? RecommendedSpecs { get; set; }
    public string Scene360Id { get; set; } = "living-room";
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; } = 1;
}

public class UpdateSurfaceRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string Tagline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public List<string>? RecommendedSpecs { get; set; }
    public string Scene360Id { get; set; } = "living-room";
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
}
