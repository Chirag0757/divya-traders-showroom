using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

public class AdminAuthAuditLog
{
    public int Id { get; set; }
    [MaxLength(160)]
    public string Email { get; set; } = string.Empty;
    [MaxLength(60)]
    public string EventType { get; set; } = string.Empty;
    [MaxLength(64)]
    public string IpAddress { get; set; } = string.Empty;
    [MaxLength(400)]
    public string Details { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
