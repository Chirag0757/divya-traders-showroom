using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Catalog;
using DivyaTraders.Application.DTOs.Responses.Catalog;

namespace DivyaTraders.Application.Interfaces.Services;

public interface ICatalogService
{
    Task<PagedResponse<CatalogResponse>> GetPagedAsync(GetCatalogsRequest request, CancellationToken ct = default);
    Task<List<CatalogResponse>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default);
    Task<CatalogResponse> GetByIdAsync(int id, CancellationToken ct = default);
    Task<CatalogResponse> CreateAsync(CreateCatalogRequest request, CancellationToken ct = default);
    Task<CatalogResponse> UpdateAsync(int id, UpdateCatalogRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
    Task<(byte[] Bytes, string FileName)> DownloadCatalogAsync(int id, string webRootDir, string frontendPublicDir, CancellationToken ct = default);
}
