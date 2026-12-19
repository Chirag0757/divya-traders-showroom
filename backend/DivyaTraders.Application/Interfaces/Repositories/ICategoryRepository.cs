using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Category;

namespace DivyaTraders.Application.Interfaces.Repositories;

public interface ICategoryRepository
{
    Task<(List<Category> Items, int TotalRecords)> GetPagedAsync(GetCategoriesRequest request, CancellationToken ct = default);
    Task<List<Category>> GetAllAsync(bool activeOnly = false, bool featuredOnly = false, CancellationToken ct = default);
    Task<Category?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<Category?> GetBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default);
    Task<bool> SlugExistsAsync(string slug, int? excludeId = null, CancellationToken ct = default);
    Task<Category> AddAsync(Category category, CancellationToken ct = default);
    Task UpdateAsync(Category category, CancellationToken ct = default);
    Task DeleteAsync(Category category, CancellationToken ct = default);
    Task<int> CountAsync(bool activeOnly = false, CancellationToken ct = default);
}
