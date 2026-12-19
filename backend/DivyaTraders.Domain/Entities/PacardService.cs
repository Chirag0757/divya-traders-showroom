using System.ComponentModel.DataAnnotations;
using DivyaTraders.Domain.Common;

namespace DivyaTraders.Domain.Entities;

public class PacardService : IAuditableEntity
{
    public int Id { get; set; }
    [Required, MaxLength(160)]
    public string Title { get; set; } = string.Empty;
    [Required, MaxLength(180)]
    public string Slug { get; set; } = string.Empty;
    [Required, MaxLength(50)]
    public string ServiceCode { get; set; } = string.Empty;
    [MaxLength(80)]
    public string ServiceType { get; set; } = "Architectural & Trade";
    [MaxLength(400)]
    public string Summary { get; set; } = string.Empty;
    [MaxLength(2500)]
    public string Description { get; set; } = string.Empty;
    public string DeliverablesJson { get; set; } = "[]";
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}
