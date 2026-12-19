using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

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
