using System.ComponentModel.DataAnnotations;
using DivyaTraders.Domain.Common;

namespace DivyaTraders.Domain.Entities;

public class Category : IAuditableEntity
{
    public int Id { get; set; }
    public int? BusinessDivisionId { get; set; }
    public BusinessDivision? BusinessDivision { get; set; }

    [Required, MaxLength(120)]
    public string Name { get; set; } = string.Empty;
    [Required, MaxLength(140)]
    public string Slug { get; set; } = string.Empty;
    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; } = true;
    public int DisplayOrder { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<Product> Products { get; set; } = new List<Product>();
}
