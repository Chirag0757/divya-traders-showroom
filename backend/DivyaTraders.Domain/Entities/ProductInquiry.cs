using System.ComponentModel.DataAnnotations;
using DivyaTraders.Domain.Common;

namespace DivyaTraders.Domain.Entities;

public class ProductInquiry : IAuditableEntity
{
    public int Id { get; set; }
    [Required, MaxLength(40)]
    public string ReferenceNumber { get; set; } = string.Empty;
    public int ProductId { get; set; }
    [MaxLength(160)]
    public string ProductNameSnapshot { get; set; } = string.Empty;
    [MaxLength(60)]
    public string ProductCodeSnapshot { get; set; } = string.Empty;
    [Required, MaxLength(40)]
    public string InquiryType { get; set; } = "Enquire About This Tile";
    [Required, MaxLength(120)]
    public string CustomerName { get; set; } = string.Empty;
    [Required, MaxLength(160)]
    public string CustomerEmail { get; set; } = string.Empty;
    [MaxLength(40)]
    public string CustomerPhone { get; set; } = string.Empty;
    [MaxLength(160)]
    public string CompanyName { get; set; } = string.Empty;
    [MaxLength(80)]
    public string ProjectType { get; set; } = "Residential";
    [MaxLength(60)]
    public string EstimatedAreaSqFt { get; set; } = string.Empty;
    [MaxLength(2000)]
    public string Message { get; set; } = string.Empty;
    [Required, MaxLength(30)]
    public string Status { get; set; } = "New";
    [MaxLength(1000)]
    public string AdminNotes { get; set; } = string.Empty;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;
}
