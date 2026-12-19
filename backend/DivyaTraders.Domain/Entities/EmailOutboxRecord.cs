using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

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
