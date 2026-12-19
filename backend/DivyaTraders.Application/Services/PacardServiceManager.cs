using AutoMapper;
using DivyaTraders.Application.Common.Exceptions;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.PacardService;
using DivyaTraders.Application.DTOs.Responses.PacardService;

namespace DivyaTraders.Application.Services;

public class PacardServiceManager : IPacardServiceManager
{
    private readonly IPacardServiceRepository _repository;
    private readonly IMapper _mapper;
    private readonly ICacheService _cache;

    public PacardServiceManager(IPacardServiceRepository repository, IMapper mapper, ICacheService cache)
    {
        _repository = repository;
        _mapper = mapper;
        _cache = cache;
    }

    public async Task<PagedResponse<PacardServiceResponse>> GetPagedAsync(GetPacardServicesRequest request, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.ServicesListVersion, ct);
        var cacheKey = $"{CacheKeys.ServicesPrefix}:v{version}:p{request.PageNumber}:s{request.PageSize}:t{request.ServiceType}:a{request.IsActive}:q{request.Search}:sb{request.SortBy}:sd{request.SortDirection}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var (items, totalRecords) = await _repository.GetPagedAsync(request, ct);
            var mapped = _mapper.Map<List<PacardServiceResponse>>(items);
            return PagedResponse<PacardServiceResponse>.Create(mapped, totalRecords, request.PageNumber, request.PageSize);
        }, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
    }

    public async Task<List<PacardServiceResponse>> GetAllAsync(bool activeOnly = false, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.ServicesListVersion, ct);
        var cacheKey = $"{CacheKeys.ServicesPrefix}:v{version}:all:a{activeOnly}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var items = await _repository.GetAllAsync(activeOnly, ct);
            return _mapper.Map<List<PacardServiceResponse>>(items);
        }, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
    }

    public async Task<PacardServiceResponse> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var entity = await _repository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException("PACARD service not found.");
        return _mapper.Map<PacardServiceResponse>(entity);
    }

    public async Task<PacardServiceResponse> GetBySlugAsync(string slug, CancellationToken ct = default)
    {
        var cacheKey = CacheKeys.ServiceBySlug(slug);
        var cached = await _cache.GetAsync<PacardServiceResponse>(cacheKey, ct);
        if (cached != null) return cached;

        var entity = await _repository.GetBySlugAsync(slug, activeOnly: true, ct)
            ?? throw new NotFoundException("PACARD Service not found.");

        var dto = _mapper.Map<PacardServiceResponse>(entity);
        await _cache.SetAsync(cacheKey, dto, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
        return dto;
    }

    public async Task<PacardServiceResponse> CreateAsync(CreatePacardServiceRequest request, CancellationToken ct = default)
    {
        var entity = _mapper.Map<PacardService>(request);
        entity.Slug = string.IsNullOrWhiteSpace(request.Slug)
            ? JsonMappingHelper.Slugify(request.Title)
            : JsonMappingHelper.Slugify(request.Slug);
        entity.CreatedAtUtc = DateTime.UtcNow;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        var created = await _repository.AddAsync(entity, ct);
        await InvalidateAsync(created.Id, created.Slug, ct);
        return _mapper.Map<PacardServiceResponse>(created);
    }

    public async Task<PacardServiceResponse> UpdateAsync(int id, UpdatePacardServiceRequest request, CancellationToken ct = default)
    {
        var entity = await _repository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException("PACARD service not found.");

        var oldSlug = entity.Slug;
        _mapper.Map(request, entity);
        entity.Slug = string.IsNullOrWhiteSpace(request.Slug)
            ? JsonMappingHelper.Slugify(request.Title)
            : JsonMappingHelper.Slugify(request.Slug);
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await _repository.UpdateAsync(entity, ct);
        await InvalidateAsync(entity.Id, oldSlug, ct);
        await _cache.RemoveAsync(CacheKeys.ServiceBySlug(entity.Slug), ct);
        return _mapper.Map<PacardServiceResponse>(entity);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var entity = await _repository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException("PACARD service not found.");

        await _repository.DeleteAsync(entity, ct);
        await InvalidateAsync(id, entity.Slug, ct);
    }

    private async Task InvalidateAsync(int id, string slug, CancellationToken ct)
    {
        await _cache.RemoveAsync(CacheKeys.ServiceById(id), ct);
        await _cache.RemoveAsync(CacheKeys.ServiceBySlug(slug), ct);
        await _cache.IncrementVersionAsync(CacheKeys.ServicesListVersion, ct);
    }
}
