using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Catalog;

namespace DivyaTraders.Application.Interfaces.Repositories;

public interface ICatalogRepository
{
    Task<(List<CatalogDocument> Items, int TotalRecords)> GetPagedAsync(GetCatalogsRequest request, CancellationToken ct = default);
    Task<List<CatalogDocument>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<CatalogDocument?> GetByIdAsync(int id, bool activeOnly = false, CancellationToken ct = default);
    Task<CatalogDocument> AddAsync(CatalogDocument catalog, CancellationToken ct = default);
    Task UpdateAsync(CatalogDocument catalog, CancellationToken ct = default);
    Task DeleteAsync(CatalogDocument catalog, CancellationToken ct = default);
}
