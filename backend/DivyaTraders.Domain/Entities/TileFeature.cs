using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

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
