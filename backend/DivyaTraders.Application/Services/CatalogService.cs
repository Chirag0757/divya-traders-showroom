using AutoMapper;
using DivyaTraders.Application.Common.Exceptions;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Catalog;
using DivyaTraders.Application.DTOs.Responses.Catalog;

namespace DivyaTraders.Application.Services;

public class CatalogService : ICatalogService
{
    private readonly ICatalogRepository _catalogRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IProductRepository _productRepository;
    private readonly IPacardServiceRepository _serviceRepository;
    private readonly IPdfCatalogGenerator _pdfGenerator;
    private readonly IMapper _mapper;
    private readonly ICacheService _cache;

    public CatalogService(
        ICatalogRepository catalogRepository,
        ICategoryRepository categoryRepository,
        IProductRepository productRepository,
        IPacardServiceRepository serviceRepository,
        IPdfCatalogGenerator pdfGenerator,
        IMapper mapper,
        ICacheService cache)
    {
        _catalogRepository = catalogRepository;
        _categoryRepository = categoryRepository;
        _productRepository = productRepository;
        _serviceRepository = serviceRepository;
        _pdfGenerator = pdfGenerator;
        _mapper = mapper;
        _cache = cache;
    }

    public async Task<PagedResponse<CatalogResponse>> GetPagedAsync(GetCatalogsRequest request, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.CatalogsListVersion, ct);
        var cacheKey = $"{CacheKeys.CatalogsPrefix}:v{version}:p{request.PageNumber}:s{request.PageSize}:t{request.CategoryTag}:e{request.Edition}:a{request.IsActive}:q{request.Search}:sb{request.SortBy}:sd{request.SortDirection}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var (items, totalRecords) = await _catalogRepository.GetPagedAsync(request, ct);
            var mapped = _mapper.Map<List<CatalogResponse>>(items);
            return PagedResponse<CatalogResponse>.Create(mapped, totalRecords, request.PageNumber, request.PageSize);
        }, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
    }

    public async Task<List<CatalogResponse>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.CatalogsListVersion, ct);
        var cacheKey = $"{CacheKeys.CatalogsPrefix}:v{version}:all:a{activeOnly}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var items = await _catalogRepository.GetAllAsync(activeOnly, ct);
            return _mapper.Map<List<CatalogResponse>>(items);
        }, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
    }

    public async Task<CatalogResponse> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var cacheKey = CacheKeys.CatalogById(id);
        var cached = await _cache.GetAsync<CatalogResponse>(cacheKey, ct);
        if (cached != null) return cached;

        var doc = await _catalogRepository.GetByIdAsync(id, activeOnly: false, ct)
            ?? throw new NotFoundException("Catalog not found.");

        var dto = _mapper.Map<CatalogResponse>(doc);
        await _cache.SetAsync(cacheKey, dto, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
        return dto;
    }

    public async Task<CatalogResponse> CreateAsync(CreateCatalogRequest request, CancellationToken ct = default)
    {
        var doc = _mapper.Map<CatalogDocument>(request);
        doc.CreatedAtUtc = DateTime.UtcNow;

        var created = await _catalogRepository.AddAsync(doc, ct);
        if (string.IsNullOrWhiteSpace(created.FileUrl))
        {
            created.FileUrl = $"/api/catalogs/{created.Id}/download";
            await _catalogRepository.UpdateAsync(created, ct);
        }

        await InvalidateAsync(created.Id, ct);
        return _mapper.Map<CatalogResponse>(created);
    }

    public async Task<CatalogResponse> UpdateAsync(int id, UpdateCatalogRequest request, CancellationToken ct = default)
    {
        var doc = await _catalogRepository.GetByIdAsync(id, activeOnly: false, ct)
            ?? throw new NotFoundException("Catalog not found.");

        _mapper.Map(request, doc);
        if (string.IsNullOrWhiteSpace(doc.FileUrl))
        {
            doc.FileUrl = $"/api/catalogs/{id}/download";
        }

        await _catalogRepository.UpdateAsync(doc, ct);
        await InvalidateAsync(doc.Id, ct);
        return _mapper.Map<CatalogResponse>(doc);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var doc = await _catalogRepository.GetByIdAsync(id, activeOnly: false, ct)
            ?? throw new NotFoundException("Catalog not found.");

        await _catalogRepository.DeleteAsync(doc, ct);
        await InvalidateAsync(id, ct);
    }

    public async Task<(byte[] Bytes, string FileName)> DownloadCatalogAsync(int id, string webRootDir, string frontendPublicDir, CancellationToken ct = default)
    {
        var doc = await _catalogRepository.GetByIdAsync(id, activeOnly: true, ct)
            ?? throw new NotFoundException("Catalog not found.");

        var fileName = $"{JsonMappingHelper.Slugify(doc.Title)}.pdf";

        if (!string.IsNullOrWhiteSpace(doc.FileUrl) && doc.FileUrl.StartsWith("/uploads/", StringComparison.OrdinalIgnoreCase))
        {
            var safePath = Path.GetFullPath(Path.Combine(webRootDir, doc.FileUrl.TrimStart('/').Replace('/', Path.DirectorySeparatorChar)));
            if (safePath.StartsWith(Path.GetFullPath(webRootDir)) && File.Exists(safePath))
            {
                var bytes = await File.ReadAllBytesAsync(safePath, ct);
                return (bytes, fileName);
            }
        }

        var categories = await _categoryRepository.GetAllAsync(activeOnly: true, featuredOnly: false, ct);
        var products = await _productRepository.GetActiveForShowroomAsync(null, null, ct);
        var services = await _serviceRepository.GetAllAsync(activeOnly: true, ct);
        var pdfBytes = _pdfGenerator.BuildCatalogPdf(doc, categories, products, webRootDir, frontendPublicDir, services);
        return (pdfBytes, fileName);
    }

    private async Task InvalidateAsync(int id, CancellationToken ct)
    {
        await _cache.RemoveAsync(CacheKeys.CatalogById(id), ct);
        await _cache.IncrementVersionAsync(CacheKeys.CatalogsListVersion, ct);
    }
}
