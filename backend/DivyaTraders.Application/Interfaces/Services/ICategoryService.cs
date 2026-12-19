using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Category;
using DivyaTraders.Application.DTOs.Responses.Category;

namespace DivyaTraders.Application.Interfaces.Services;

public interface ICategoryService
{
    Task<PagedResponse<CategoryResponse>> GetPagedAsync(GetCategoriesRequest request, CancellationToken ct = default);
    Task<List<CategoryResponse>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<CategoryResponse> GetByIdAsync(int id, CancellationToken ct = default);
    Task<CategoryDetailResponse> GetBySlugAsync(string slug, CancellationToken ct = default);
    Task<CategoryResponse> CreateAsync(CreateCategoryRequest request, CancellationToken ct = default);
    Task<CategoryResponse> UpdateAsync(int id, UpdateCategoryRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}
