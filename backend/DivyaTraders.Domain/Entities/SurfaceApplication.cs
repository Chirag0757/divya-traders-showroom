using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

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
