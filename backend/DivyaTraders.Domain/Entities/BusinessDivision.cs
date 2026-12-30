using System.ComponentModel.DataAnnotations;
using DivyaTraders.Domain.Common;

namespace DivyaTraders.Domain.Entities;

public class BusinessDivision : IAuditableEntity
{
    public int Id { get; set; }

    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;

    [Required, MaxLength(140)]
    public string Slug { get; set; } = string.Empty;

    [MaxLength(240)]
    public string Tagline { get; set; } = string.Empty;

    [MaxLength(1500)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;

    [MaxLength(60)]
    public string IconName { get; set; } = "layers";

    /// <summary>
    /// Controls public card/detail UI labels & features: "tile", "power-equipment", or "generic-trade".
    /// </summary>
    [Required, MaxLength(40)]
    public string ProductTemplateType { get; set; } = "generic-trade";

    public bool Show360ByDefault { get; set; }

    [MaxLength(80)]
    public string PrimarySpecLabel { get; set; } = "Specification";

    [MaxLength(80)]
    public string SecondarySpecLabel { get; set; } = "Configuration";

    [MaxLength(80)]
    public string TertiarySpecLabel { get; set; } = "Standard / Pack";

    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<Category> Categories { get; set; } = new List<Category>();
}
