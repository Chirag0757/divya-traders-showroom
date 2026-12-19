using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Product;
using DivyaTraders.Application.DTOs.Responses.Product;

namespace DivyaTraders.Application.Interfaces.Services;

public interface IProductService
{
    Task<PagedResponse<ProductResponse>> GetPagedAsync(GetProductsRequest request, CancellationToken ct = default);
    Task<List<ProductResponse>> GetAllAsync(int? categoryId = null, CancellationToken ct = default);
    Task<List<ProductResponse>> GetShowroomProductsAsync(string? categorySlug = null, string? surface = null, bool? featured = null, string? q = null, CancellationToken ct = default);
    Task<ProductResponse> GetByIdAsync(int id, CancellationToken ct = default);
    Task<ProductDetailResponse> GetBySlugAsync(string slug, CancellationToken ct = default);
    Task<ProductResponse> CreateAsync(CreateProductRequest request, CancellationToken ct = default);
    Task<ProductResponse> UpdateAsync(int id, UpdateProductRequest request, CancellationToken ct = default);
    Task<object> UpdateVisibilityAsync(int id, UpdateProductVisibilityRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}
