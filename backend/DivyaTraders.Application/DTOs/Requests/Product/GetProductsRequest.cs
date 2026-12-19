using DivyaTraders.Application.Common;

namespace DivyaTraders.Application.DTOs.Requests.Product;

public class GetProductsRequest : PaginationRequest
{
    public int? CategoryId { get; set; }
    public string? CategorySlug { get; set; }
    public string? Surface { get; set; }
    public bool? IsActive { get; set; }
    public bool? IsFeatured { get; set; }
}
