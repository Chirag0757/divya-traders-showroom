using AutoMapper;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.Common.Exceptions;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Application.DTOs.Requests.Division;
using DivyaTraders.Application.DTOs.Responses.Category;
using DivyaTraders.Application.DTOs.Responses.Division;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using Microsoft.Extensions.Logging;

namespace DivyaTraders.Application.Services;

public class BusinessDivisionService : IBusinessDivisionService
{
    private readonly IBusinessDivisionRepository _divisionRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;
    private readonly ICacheService _cache;
    private readonly ILogger<BusinessDivisionService> _logger;

    public BusinessDivisionService(
        IBusinessDivisionRepository divisionRepository,
        ICategoryRepository categoryRepository,
        IProductRepository productRepository,
        IMapper mapper,
        ICacheService cache,
        ILogger<BusinessDivisionService> logger)
    {
        _divisionRepository = divisionRepository;
        _categoryRepository = categoryRepository;
        _productRepository = productRepository;
        _mapper = mapper;
        _cache = cache;
        _logger = logger;
    }

    public async Task<PagedResponse<BusinessDivisionResponse>> GetPagedAsync(GetBusinessDivisionsRequest request, CancellationToken ct = default)
    {
        var divVersion = await _cache.GetVersionAsync(CacheKeys.DivisionsListVersion, ct);
        var catVersion = await _cache.GetVersionAsync(CacheKeys.CategoriesListVersion, ct);
        var prodVersion = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.DivisionsPrefix}:v{divVersion}:cv{catVersion}:pv{prodVersion}:p{request.PageNumber}:s{request.PageSize}:a{request.IsActive}:f{request.IsFeatured}:q{request.Search}:sb{request.SortBy}:sd{request.SortDirection}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var (items, totalRecords) = await _divisionRepository.GetPagedAsync(request, ct);
            var allCategories = await _categoryRepository.GetAllAsync(activeOnly: false, featuredOnly: false, ct);
            var prodCounts = await _productRepository.GetAllCountsByCategoryAsync(ct);

            var mapped = items.Select(d =>
            {
                var dto = _mapper.Map<BusinessDivisionResponse>(d);
                var divCats = allCategories.Where(c => c.BusinessDivisionId == d.Id).ToList();
                dto.CategoryCount = divCats.Count;
                dto.ProductCount = divCats.Sum(c => prodCounts.GetValueOrDefault(c.Id, 0));
                return dto;
            }).ToList();

            return PagedResponse<BusinessDivisionResponse>.Create(mapped, totalRecords, request.PageNumber, request.PageSize);
        }, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
    }

    public async Task<List<BusinessDivisionTreeResponse>> GetActiveTreeAsync(CancellationToken ct = default)
    {
        var divVersion = await _cache.GetVersionAsync(CacheKeys.DivisionsListVersion, ct);
        var catVersion = await _cache.GetVersionAsync(CacheKeys.CategoriesListVersion, ct);
        var prodVersion = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.DivisionsTree}:v{divVersion}:cv{catVersion}:pv{prodVersion}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var divisions = await _divisionRepository.GetAllAsync(activeOnly: true, featuredOnly: false, ct);
            var categories = await _categoryRepository.GetAllAsync(activeOnly: true, featuredOnly: false, ct);
            var activeProductCounts = await _productRepository.GetActiveCountsByCategoryAsync(ct);

            return divisions.Select(d =>
            {
                var dto = _mapper.Map<BusinessDivisionTreeResponse>(d);
                var divCats = categories
                    .Where(c => c.BusinessDivisionId == d.Id)
                    .Select(c =>
                    {
                        var cDto = _mapper.Map<CategoryResponse>(c);
                        cDto.ProductCount = activeProductCounts.GetValueOrDefault(c.Id, 0);
                        return cDto;
                    })
                    .ToList();

                dto.Categories = divCats;
                dto.CategoryCount = divCats.Count;
                dto.ProductCount = divCats.Sum(c => c.ProductCount);
                return dto;
            }).ToList();
        }, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
    }

    public async Task<BusinessDivisionResponse> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var entity = await _divisionRepository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Business division with ID {id} not found.");

        var dto = _mapper.Map<BusinessDivisionResponse>(entity);
        var allCategories = await _categoryRepository.GetAllAsync(activeOnly: false, featuredOnly: false, ct);
        var prodCounts = await _productRepository.GetAllCountsByCategoryAsync(ct);
        var divCats = allCategories.Where(c => c.BusinessDivisionId == id).ToList();
        dto.CategoryCount = divCats.Count;
        dto.ProductCount = divCats.Sum(c => prodCounts.GetValueOrDefault(c.Id, 0));
        return dto;
    }

    public async Task<BusinessDivisionTreeResponse> GetBySlugAsync(string slug, CancellationToken ct = default)
    {
        var normalized = slug.Trim().ToLowerInvariant();
        var tree = await GetActiveTreeAsync(ct);
        return tree.FirstOrDefault(d => d.Slug.Equals(normalized, StringComparison.OrdinalIgnoreCase))
            ?? throw new NotFoundException("Business division not found.");
    }

    public async Task<BusinessDivisionResponse> CreateAsync(CreateBusinessDivisionRequest request, CancellationToken ct = default)
    {
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? JsonMappingHelper.Slugify(request.Name)
            : JsonMappingHelper.Slugify(request.Slug);

        if (await _divisionRepository.SlugExistsAsync(slug, null, ct))
            throw new ConflictException($"A business division with slug '{slug}' already exists.");

        var entity = _mapper.Map<BusinessDivision>(request);
        entity.Slug = slug;
        entity.ProductTemplateType = NormalizeTemplate(request.ProductTemplateType);
        entity.CreatedAtUtc = DateTime.UtcNow;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        var created = await _divisionRepository.AddAsync(entity, ct);
        await InvalidateAsync(created.Slug, ct);
        _logger.LogInformation("Created business division {DivisionId} ({DivisionSlug})", created.Id, created.Slug);
        return _mapper.Map<BusinessDivisionResponse>(created);
    }

    public async Task<BusinessDivisionResponse> UpdateAsync(int id, UpdateBusinessDivisionRequest request, CancellationToken ct = default)
    {
        var entity = await _divisionRepository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException("Business division not found.");

        var oldSlug = entity.Slug;
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? JsonMappingHelper.Slugify(request.Name)
            : JsonMappingHelper.Slugify(request.Slug);

        if (await _divisionRepository.SlugExistsAsync(slug, id, ct))
            throw new ConflictException($"Another business division already uses slug '{slug}'.");

        _mapper.Map(request, entity);
        entity.Slug = slug;
        entity.ProductTemplateType = NormalizeTemplate(request.ProductTemplateType);
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await _divisionRepository.UpdateAsync(entity, ct);
        await InvalidateAsync(oldSlug, ct);
        await _cache.RemoveAsync(CacheKeys.DivisionBySlug(entity.Slug), ct);

        return await GetByIdAsync(id, ct);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var entity = await _divisionRepository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException("Business division not found.");

        var categoryCount = await _divisionRepository.CountCategoriesAsync(id, ct);
        if (categoryCount > 0)
        {
            throw new ConflictException(
                $"Cannot delete '{entity.Name}' because {categoryCount} category(ies) belong to it. Reassign or delete those categories first.");
        }

        await _divisionRepository.DeleteAsync(entity, ct);
        await InvalidateAsync(entity.Slug, ct);
    }

    private static string NormalizeTemplate(string? template)
    {
        return (template?.Trim().ToLowerInvariant()) switch
        {
            "tile" => "tile",
            "power-equipment" => "power-equipment",
            _ => "generic-trade"
        };
    }

    private async Task InvalidateAsync(string slug, CancellationToken ct)
    {
        await _cache.RemoveAsync(CacheKeys.DivisionBySlug(slug), ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        await _cache.RemoveAsync(CacheKeys.DashboardStats, ct);
        await _cache.IncrementVersionAsync(CacheKeys.DivisionsListVersion, ct);
        await _cache.IncrementVersionAsync(CacheKeys.CategoriesListVersion, ct);
        await _cache.IncrementVersionAsync(CacheKeys.ProductsListVersion, ct);
    }
}
