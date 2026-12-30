using AutoMapper;
using DivyaTraders.Application.Common.Exceptions;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Category;
using DivyaTraders.Application.DTOs.Responses.Category;
using DivyaTraders.Application.DTOs.Responses.Product;
using Microsoft.Extensions.Logging;

namespace DivyaTraders.Application.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;
    private readonly IProductRepository _productRepository;
    private readonly IMapper _mapper;
    private readonly ICacheService _cache;
    private readonly ILogger<CategoryService> _logger;

    public CategoryService(
        ICategoryRepository categoryRepository,
        IProductRepository productRepository,
        IMapper mapper,
        ICacheService cache,
        ILogger<CategoryService> logger)
    {
        _categoryRepository = categoryRepository;
        _productRepository = productRepository;
        _mapper = mapper;
        _cache = cache;
        _logger = logger;
    }

    public async Task<PagedResponse<CategoryResponse>> GetPagedAsync(GetCategoriesRequest request, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.CategoriesListVersion, ct);
        var divVersion = await _cache.GetVersionAsync(CacheKeys.DivisionsListVersion, ct);
        var cacheKey = $"divyatraders:categories:v{version}:dv{divVersion}:p{request.PageNumber}:s{request.PageSize}:d{request.BusinessDivisionId}:ds{request.DivisionSlug}:n{request.CategoryName}:a{request.IsActive}:f{request.IsFeatured}:q{request.Search}:sb{request.SortBy}:sd{request.SortDirection}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var (items, totalRecords) = await _categoryRepository.GetPagedAsync(request, ct);
            var counts = await _productRepository.GetAllCountsByCategoryAsync(ct);
            var mapped = items.Select(c =>
            {
                var dto = _mapper.Map<CategoryResponse>(c);
                dto.ProductCount = counts.GetValueOrDefault(c.Id, 0);
                return dto;
            }).ToList();

            return PagedResponse<CategoryResponse>.Create(mapped, totalRecords, request.PageNumber, request.PageSize);
        }, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
    }

    public async Task<CategoryResponse> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var category = await _categoryRepository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException($"Category with ID {id} not found.");

        var dto = _mapper.Map<CategoryResponse>(category);
        dto.ProductCount = await _productRepository.CountByCategoryAsync(id, includeDeleted: false, ct);
        return dto;
    }

    public async Task<CategoryDetailResponse> GetBySlugAsync(string slug, int pageNumber = 1, int pageSize = 15, CancellationToken ct = default)
    {
        var safePage = pageNumber < 1 ? 1 : pageNumber;
        var safeSize = pageSize < 1 ? 15 : (pageSize > PaginationRequest.MaxPageSize ? PaginationRequest.MaxPageSize : pageSize);

        var catVersion = await _cache.GetVersionAsync(CacheKeys.CategoriesListVersion, ct);
        var prodVersion = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.CategoryBySlug(slug)}:cv{catVersion}:pv{prodVersion}:p{safePage}:s{safeSize}";
        var cached = await _cache.GetAsync<CategoryDetailResponse>(cacheKey, ct);
        if (cached != null) return cached;

        var category = await _categoryRepository.GetBySlugAsync(slug, activeOnly: true, ct)
            ?? throw new NotFoundException("Collection not found.");

        var pagedReq = new DivyaTraders.Application.DTOs.Requests.Product.GetProductsRequest
        {
            CategorySlug = category.Slug,
            IsActive = true,
            PageNumber = safePage,
            PageSize = safeSize,
            SortBy = "Id",
            SortDirection = "ASC"
        };

        var (pageItems, totalCount) = await _productRepository.GetPagedAsync(pagedReq, ct);
        var (finishes, applications, brands) = await _productRepository.GetFilterMetadataByCategoryAsync(category.Slug, ct);

        var catDto = _mapper.Map<CategoryResponse>(category);
        catDto.ProductCount = totalCount;

        var detail = new CategoryDetailResponse
        {
            Category = catDto,
            Products = PagedResponse<ProductResponse>.Create(_mapper.Map<List<ProductResponse>>(pageItems), totalCount, safePage, safeSize),
            AvailableFinishes = finishes,
            AvailableApplications = applications,
            AvailableBrands = brands
        };

        await _cache.SetAsync(cacheKey, detail, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
        return detail;
    }

    public async Task<CategoryResponse> CreateAsync(CreateCategoryRequest request, CancellationToken ct = default)
    {
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? JsonMappingHelper.Slugify(request.Name)
            : JsonMappingHelper.Slugify(request.Slug);

        if (await _categoryRepository.SlugExistsAsync(slug, null, ct))
            throw new ConflictException($"A category with slug '{slug}' already exists.");

        var entity = _mapper.Map<Category>(request);
        entity.Slug = slug;
        entity.CreatedAtUtc = DateTime.UtcNow;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        var created = await _categoryRepository.AddAsync(entity, ct);
        await InvalidateCategoryCachesAsync(created.Slug, ct);

        _logger.LogInformation("Created category {CategoryId} ({CategorySlug})", created.Id, created.Slug);
        return _mapper.Map<CategoryResponse>(created);
    }

    public async Task<CategoryResponse> UpdateAsync(int id, UpdateCategoryRequest request, CancellationToken ct = default)
    {
        var entity = await _categoryRepository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException("Category not found.");

        var oldSlug = entity.Slug;
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? JsonMappingHelper.Slugify(request.Name)
            : JsonMappingHelper.Slugify(request.Slug);

        if (await _categoryRepository.SlugExistsAsync(slug, id, ct))
            throw new ConflictException($"Another category already uses slug '{slug}'.");

        _mapper.Map(request, entity);
        entity.Slug = slug;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await _categoryRepository.UpdateAsync(entity, ct);
        await InvalidateCategoryCachesAsync(oldSlug, ct);
        await _cache.RemoveAsync(CacheKeys.CategoryBySlug(entity.Slug), ct);

        var dto = _mapper.Map<CategoryResponse>(entity);
        dto.ProductCount = await _productRepository.CountByCategoryAsync(id, includeDeleted: false, ct);
        return dto;
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var entity = await _categoryRepository.GetByIdAsync(id, ct)
            ?? throw new NotFoundException("Category not found.");

        var activeCount = await _productRepository.CountByCategoryAsync(id, includeDeleted: false, ct);
        var anyCount = await _productRepository.CountByCategoryAsync(id, includeDeleted: true, ct);
        if (activeCount > 0 || anyCount > 0)
        {
            throw new ConflictException(
                $"Cannot delete '{entity.Name}' because {Math.Max(activeCount, anyCount)} product(s) are assigned to it. Reassign products or deactivate the category instead.");
        }

        await _categoryRepository.DeleteAsync(entity, ct);
        await InvalidateCategoryCachesAsync(entity.Slug, ct);
        _logger.LogInformation("Deleted category {CategoryId} ({CategoryName})", entity.Id, entity.Name);
    }

    private async Task InvalidateCategoryCachesAsync(string slug, CancellationToken ct)
    {
        await _cache.RemoveAsync(CacheKeys.CategoryBySlug(slug), ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        await _cache.RemoveAsync(CacheKeys.DashboardStats, ct);
        await _cache.IncrementVersionAsync(CacheKeys.CategoriesListVersion, ct);
        await _cache.IncrementVersionAsync(CacheKeys.DivisionsListVersion, ct);
        await _cache.IncrementVersionAsync(CacheKeys.ProductsListVersion, ct);
        await _cache.IncrementVersionAsync(CacheKeys.SurfacesListVersion, ct);
    }
}
