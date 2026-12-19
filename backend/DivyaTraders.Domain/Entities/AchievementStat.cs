using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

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
