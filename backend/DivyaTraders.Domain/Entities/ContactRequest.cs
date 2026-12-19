using System.ComponentModel.DataAnnotations;
using DivyaTraders.Domain.Common;

namespace DivyaTraders.Domain.Entities;

public class ContactRequest : IAuditableEntity
{
    public int Id { get; set; }
    [Required, MaxLength(40)]
    public string ReferenceNumber { get; set; } = string.Empty;
    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;
    [Required, MaxLength(160)]
    public string Email { get; set; } = string.Empty;
    [MaxLength(40)]
    public string Phone { get; set; } = string.Empty;
    [MaxLength(160)]
    public string Company { get; set; } = string.Empty;
    [Required, MaxLength(180)]
    public string Subject { get; set; } = string.Empty;
    [Required, MaxLength(2500)]
    public string Message { get; set; } = string.Empty;
    [Required, MaxLength(30)]
    public string Status { get; set; } = "New";
    [MaxLength(1000)]
    public string AdminNotes { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}
