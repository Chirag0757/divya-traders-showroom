using DivyaTraders.Application.DTOs.Requests.Division;
using DivyaTraders.Domain.Entities;

namespace DivyaTraders.Application.Interfaces.Repositories;

public interface IBusinessDivisionRepository
{
    Task<(List<BusinessDivision> Items, int TotalRecords)> GetPagedAsync(GetBusinessDivisionsRequest request, CancellationToken ct = default);
    Task<List<BusinessDivision>> GetAllAsync(bool activeOnly = false, bool featuredOnly = false, CancellationToken ct = default);
    Task<BusinessDivision?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<BusinessDivision?> GetBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default);
    Task<bool> SlugExistsAsync(string slug, int? excludeId = null, CancellationToken ct = default);
    Task<int> CountCategoriesAsync(int divisionId, CancellationToken ct = default);
    Task<BusinessDivision> AddAsync(BusinessDivision division, CancellationToken ct = default);
    Task UpdateAsync(BusinessDivision division, CancellationToken ct = default);
    Task DeleteAsync(BusinessDivision division, CancellationToken ct = default);
    Task<int> CountAsync(bool activeOnly = false, CancellationToken ct = default);
}
