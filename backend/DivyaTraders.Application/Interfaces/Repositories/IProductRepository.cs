using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Product;

namespace DivyaTraders.Application.Interfaces.Repositories;

public interface IProductRepository
{
    Task<(List<Product> Items, int TotalRecords)> GetPagedAsync(GetProductsRequest request, CancellationToken ct = default);
    Task<List<Product>> GetAllAsync(int? categoryId = null, CancellationToken ct = default);
    Task<List<Product>> GetActiveForShowroomAsync(string? categorySlug = null, bool? featured = null, CancellationToken ct = default);
    Task<Product?> GetByIdAsync(int id, bool includeCategory = true, CancellationToken ct = default);
    Task<Product?> GetBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default);
    Task<List<Product>> GetRelatedInCategoryAsync(int categoryId, int currentProductId, int take = 24, CancellationToken ct = default);
    Task<List<Product>> GetVisualizerTilesAsync(int take = 24, CancellationToken ct = default);
    Task<(List<string> Finishes, List<string> Applications, List<string> Brands)> GetFilterMetadataByCategoryAsync(string categorySlug, CancellationToken ct = default);
    Task<Dictionary<int, int>> GetSurfaceCategoryCountsAsync(string surfaceName, CancellationToken ct = default);
    Task<Dictionary<int, int>> GetActiveCountsByCategoryAsync(CancellationToken ct = default);
    Task<Dictionary<int, int>> GetAllCountsByCategoryAsync(CancellationToken ct = default);
    Task<bool> SlugExistsAsync(string slug, int? excludeId = null, CancellationToken ct = default);
    Task<bool> ProductCodeExistsAsync(string productCode, int? excludeId = null, CancellationToken ct = default);
    Task<Product> AddAsync(Product product, CancellationToken ct = default);
    Task UpdateAsync(Product product, CancellationToken ct = default);
    Task SoftDeleteAsync(Product product, CancellationToken ct = default);
    Task<int> CountAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<int> CountByCategoryAsync(int categoryId, bool includeDeleted = false, CancellationToken ct = default);
    Task<Dictionary<int, Product>> GetAllLookupIgnoreFiltersAsync(CancellationToken ct = default);
}
