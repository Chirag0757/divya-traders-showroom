using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Division;
using DivyaTraders.Application.DTOs.Responses.Division;

namespace DivyaTraders.Application.Interfaces.Services;

public interface IBusinessDivisionService
{
    Task<PagedResponse<BusinessDivisionResponse>> GetPagedAsync(GetBusinessDivisionsRequest request, CancellationToken ct = default);
    Task<List<BusinessDivisionTreeResponse>> GetActiveTreeAsync(CancellationToken ct = default);
    Task<BusinessDivisionResponse> GetByIdAsync(int id, CancellationToken ct = default);
    Task<BusinessDivisionTreeResponse> GetBySlugAsync(string slug, CancellationToken ct = default);
    Task<BusinessDivisionResponse> CreateAsync(CreateBusinessDivisionRequest request, CancellationToken ct = default);
    Task<BusinessDivisionResponse> UpdateAsync(int id, UpdateBusinessDivisionRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}
