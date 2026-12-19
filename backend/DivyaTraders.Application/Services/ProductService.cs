using AutoMapper;
using DivyaTraders.Application.Common.Exceptions;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Product;
using DivyaTraders.Application.DTOs.Responses.Product;
using Microsoft.Extensions.Logging;

namespace DivyaTraders.Application.Services;

public class ProductService : IProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IMapper _mapper;
    private readonly ICacheService _cache;
    private readonly ILogger<ProductService> _logger;

    public ProductService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository,
        IMapper mapper,
        ICacheService cache,
        ILogger<ProductService> logger)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _mapper = mapper;
        _cache = cache;
        _logger = logger;
    }

    public async Task<PagedResponse<ProductResponse>> GetPagedAsync(GetProductsRequest request, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.ProductsPrefix}:v{version}:p{request.PageNumber}:s{request.PageSize}:c{request.CategoryId}:cs{request.CategorySlug}:sf{request.Surface}:a{request.IsActive}:f{request.IsFeatured}:q{request.Search}:sb{request.SortBy}:sd{request.SortDirection}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var (items, totalRecords) = await _productRepository.GetPagedAsync(request, ct);
            var mapped = _mapper.Map<List<ProductResponse>>(items);
            return PagedResponse<ProductResponse>.Create(mapped, totalRecords, request.PageNumber, request.PageSize);
        }, TimeSpan.FromMinutes(5), TimeSpan.FromMinutes(2), ct);
    }

    public async Task<List<ProductResponse>> GetAllAsync(int? categoryId = null, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.ProductsPrefix}:v{version}:all:cat{categoryId}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var items = await _productRepository.GetAllAsync(categoryId, ct);
            return _mapper.Map<List<ProductResponse>>(items);
        }, TimeSpan.FromMinutes(5), TimeSpan.FromMinutes(2), ct);
    }

    public async Task<List<ProductResponse>> GetShowroomProductsAsync(string? categorySlug = null, string? surface = null, bool? featured = null, string? q = null, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.ProductsPrefix}:v{version}:showroom:cs{categorySlug}:sf{surface}:f{featured}:q{q}";

        return await _cache.GetOrSetAsync(cacheKey, async () =>
        {
            var items = await _productRepository.GetActiveForShowroomAsync(categorySlug, featured, ct);

            if (!string.IsNullOrWhiteSpace(surface))
            {
                items = items
                    .Where(p => JsonMappingHelper.ParseList(p.ApplicationsJson)
                        .Any(a => a.Equals(surface, StringComparison.OrdinalIgnoreCase)))
                    .ToList();
            }

            if (!string.IsNullOrWhiteSpace(q))
            {
                var term = q.Trim();
                items = items
                    .Where(p => p.Name.Contains(term, StringComparison.OrdinalIgnoreCase)
                                || p.ProductCode.Contains(term, StringComparison.OrdinalIgnoreCase)
                                || p.ShortDescription.Contains(term, StringComparison.OrdinalIgnoreCase)
                                || (p.Category?.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false))
                    .ToList();
            }

            return _mapper.Map<List<ProductResponse>>(items);
        }, TimeSpan.FromMinutes(5), TimeSpan.FromMinutes(2), ct);
    }

    public async Task<ProductResponse> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.ProductById(id)}:v{version}";
        var cached = await _cache.GetAsync<ProductResponse>(cacheKey, ct);
        if (cached != null) return cached;

        var product = await _productRepository.GetByIdAsync(id, includeCategory: true, ct)
            ?? throw new NotFoundException($"Product with ID {id} not found.");

        var response = _mapper.Map<ProductResponse>(product);
        await _cache.SetAsync(cacheKey, response, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
        return response;
    }

    public async Task<ProductDetailResponse> GetBySlugAsync(string slug, CancellationToken ct = default)
    {
        var version = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.ProductBySlug(slug)}:v{version}";
        var cached = await _cache.GetAsync<ProductDetailResponse>(cacheKey, ct);
        if (cached != null) return cached;

        var product = await _productRepository.GetBySlugAsync(slug, activeOnly: true, ct)
            ?? throw new NotFoundException("Tile product not found.");

        var relatedInCategory = await _productRepository.GetRelatedInCategoryAsync(product.CategoryId, product.Id, 24, ct);
        var visualizerTiles = await _productRepository.GetVisualizerTilesAsync(24, ct);

        var detail = new ProductDetailResponse
        {
            Product = _mapper.Map<ProductResponse>(product),
            CategoryTiles = _mapper.Map<List<ProductResponse>>(relatedInCategory),
            VisualizerTiles = _mapper.Map<List<ProductResponse>>(visualizerTiles)
        };

        await _cache.SetAsync(cacheKey, detail, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
        return detail;
    }

    public async Task<ProductResponse> CreateAsync(CreateProductRequest request, CancellationToken ct = default)
    {
        var category = await _categoryRepository.GetByIdAsync(request.CategoryId, ct);
        if (category == null)
            throw new BusinessValidationException("Invalid category selected.");

        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? JsonMappingHelper.Slugify(request.Name)
            : JsonMappingHelper.Slugify(request.Slug);

        if (await _productRepository.SlugExistsAsync(slug, null, ct))
            slug = $"{slug}-{Random.Shared.Next(100, 999)}";

        var code = request.ProductCode.Trim().ToUpperInvariant();
        if (await _productRepository.ProductCodeExistsAsync(code, null, ct))
            throw new ConflictException($"Product code '{code}' already exists.");

        var product = _mapper.Map<Product>(request);
        product.Slug = slug;
        product.ProductCode = code;
        product.CreatedAtUtc = DateTime.UtcNow;
        product.UpdatedAtUtc = DateTime.UtcNow;

        var created = await _productRepository.AddAsync(product, ct);
        await InvalidateProductCachesAsync(created.Id, created.Slug, ct);

        _logger.LogInformation("Created product {ProductId} ({ProductCode})", created.Id, created.ProductCode);
        return _mapper.Map<ProductResponse>(created);
    }

    public async Task<ProductResponse> UpdateAsync(int id, UpdateProductRequest request, CancellationToken ct = default)
    {
        var product = await _productRepository.GetByIdAsync(id, includeCategory: true, ct)
            ?? throw new NotFoundException($"Product with ID {id} not found.");

        var category = await _categoryRepository.GetByIdAsync(request.CategoryId, ct);
        if (category == null)
            throw new BusinessValidationException("Invalid category selected.");

        var oldSlug = product.Slug;
        var slug = string.IsNullOrWhiteSpace(request.Slug)
            ? JsonMappingHelper.Slugify(request.Name)
            : JsonMappingHelper.Slugify(request.Slug);

        if (await _productRepository.SlugExistsAsync(slug, id, ct))
            throw new ConflictException($"Slug '{slug}' is already in use.");

        var code = request.ProductCode.Trim().ToUpperInvariant();
        if (await _productRepository.ProductCodeExistsAsync(code, id, ct))
            throw new ConflictException($"Product code '{code}' is already in use.");

        _mapper.Map(request, product);
        product.Slug = slug;
        product.ProductCode = code;
        product.UpdatedAtUtc = DateTime.UtcNow;

        await _productRepository.UpdateAsync(product, ct);
        await InvalidateProductCachesAsync(product.Id, oldSlug, ct);
        if (!string.Equals(oldSlug, product.Slug, StringComparison.OrdinalIgnoreCase))
        {
            await _cache.RemoveAsync(CacheKeys.ProductBySlug(product.Slug), ct);
        }

        _logger.LogInformation("Updated product {ProductId} ({ProductCode})", product.Id, product.ProductCode);
        return _mapper.Map<ProductResponse>(product);
    }

    public async Task<object> UpdateVisibilityAsync(int id, UpdateProductVisibilityRequest request, CancellationToken ct = default)
    {
        var product = await _productRepository.GetByIdAsync(id, includeCategory: false, ct)
            ?? throw new NotFoundException($"Product with ID {id} not found.");

        if (request.IsActive.HasValue) product.IsActive = request.IsActive.Value;
        if (request.Show360View.HasValue) product.Show360View = request.Show360View.Value;
        if (request.IsFeatured.HasValue) product.IsFeatured = request.IsFeatured.Value;
        product.UpdatedAtUtc = DateTime.UtcNow;

        await _productRepository.UpdateAsync(product, ct);
        await InvalidateProductCachesAsync(product.Id, product.Slug, ct);

        return new { product.Id, product.IsActive, product.Show360View, product.IsFeatured };
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var product = await _productRepository.GetByIdAsync(id, includeCategory: false, ct)
            ?? throw new NotFoundException($"Product with ID {id} not found.");

        await _productRepository.SoftDeleteAsync(product, ct);
        await InvalidateProductCachesAsync(product.Id, product.Slug, ct);

        _logger.LogInformation("Soft-deleted product {ProductId} ({ProductName})", product.Id, product.Name);
    }

    private async Task InvalidateProductCachesAsync(int id, string slug, CancellationToken ct)
    {
        await _cache.RemoveAsync(CacheKeys.ProductById(id), ct);
        await _cache.RemoveAsync(CacheKeys.ProductBySlug(slug), ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        await _cache.RemoveAsync(CacheKeys.DashboardStats, ct);
        await _cache.IncrementVersionAsync(CacheKeys.ProductsListVersion, ct);
        await _cache.IncrementVersionAsync(CacheKeys.CategoriesListVersion, ct);
        await _cache.IncrementVersionAsync(CacheKeys.SurfacesListVersion, ct);
    }
}
