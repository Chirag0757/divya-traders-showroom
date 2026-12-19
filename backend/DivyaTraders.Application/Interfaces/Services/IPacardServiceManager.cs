using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.PacardService;
using DivyaTraders.Application.DTOs.Responses.PacardService;

namespace DivyaTraders.Application.Interfaces.Services;

public interface IPacardServiceManager
{
    Task<PagedResponse<PacardServiceResponse>> GetPagedAsync(GetPacardServicesRequest request, CancellationToken ct = default);
    Task<List<PacardServiceResponse>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<PacardServiceResponse> GetByIdAsync(int id, CancellationToken ct = default);
    Task<PacardServiceResponse> GetBySlugAsync(string slug, CancellationToken ct = default);
    Task<PacardServiceResponse> CreateAsync(CreatePacardServiceRequest request, CancellationToken ct = default);
    Task<PacardServiceResponse> UpdateAsync(int id, UpdatePacardServiceRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}
