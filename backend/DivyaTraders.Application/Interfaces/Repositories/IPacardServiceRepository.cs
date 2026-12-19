using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.PacardService;

namespace DivyaTraders.Application.Interfaces.Repositories;

public interface IPacardServiceRepository
{
    Task<(List<PacardService> Items, int TotalRecords)> GetPagedAsync(GetPacardServicesRequest request, CancellationToken ct = default);
    Task<List<PacardService>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<PacardService?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<PacardService?> GetBySlugAsync(string slug, bool activeOnly = false, CancellationToken ct = default);
    Task<PacardService> AddAsync(PacardService service, CancellationToken ct = default);
    Task UpdateAsync(PacardService service, CancellationToken ct = default);
    Task DeleteAsync(PacardService service, CancellationToken ct = default);
}
