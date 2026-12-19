using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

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
