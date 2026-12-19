using AutoMapper;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.Common.Exceptions;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Surface;
using DivyaTraders.Application.DTOs.Responses.Category;
using DivyaTraders.Application.DTOs.Responses.Product;
using DivyaTraders.Application.DTOs.Responses.Search;
using DivyaTraders.Application.DTOs.Responses.Surface;

namespace DivyaTraders.Application.Services;

public class ShowroomService : IShowroomService
{
    private readonly IContentRepository _contentRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IProductRepository _productRepository;
    private readonly IPacardServiceRepository _serviceRepository;
    private readonly IMapper _mapper;
    private readonly ICacheService _cache;

    public ShowroomService(
        IContentRepository contentRepository,
        ICategoryRepository categoryRepository,
        IProductRepository productRepository,
        IPacardServiceRepository serviceRepository,
        IMapper mapper,
        ICacheService cache)
    {
        _contentRepository = contentRepository;
        _categoryRepository = categoryRepository;
        _productRepository = productRepository;
        _serviceRepository = serviceRepository;
        _mapper = mapper;
        _cache = cache;
    }

    public Task<object> GetHomeDataAsync(CancellationToken ct = default) =>
        _cache.GetOrSetAsync<object>(CacheKeys.HomeShowroom, async () =>
        {
            var banners = await _contentRepository.GetBannersAsync(activeOnly: true, ct);
            var intro = await _contentRepository.GetContentBlockByKeyAsync("company-intro", ct);
            var achievements = await _contentRepository.GetAchievementsAsync(activeOnly: true, ct);
            var features = await _contentRepository.GetFeaturesAsync(activeOnly: true, ct);
            var surfaces = await _contentRepository.GetSurfacesAsync(activeOnly: true, ct);
            var categories = await _categoryRepository.GetAllAsync(activeOnly: true, featuredOnly: true, ct);
            var productCounts = await _productRepository.GetActiveCountsByCategoryAsync(ct);
            var featuredProducts = (await _productRepository.GetActiveForShowroomAsync(null, featured: true, ct)).Take(8).ToList();

            var featuredCategoryDtos = categories.Select(c =>
            {
                var dto = _mapper.Map<CategoryResponse>(c);
                dto.ProductCount = productCounts.GetValueOrDefault(c.Id, 0);
                return dto;
            }).ToList();

            return new
            {
                banners,
                companyIntro = intro,
                achievements,
                features,
                surfaces = _mapper.Map<List<SurfaceApplicationResponse>>(surfaces),
                featuredCategories = featuredCategoryDtos,
                featuredProducts = _mapper.Map<List<ProductResponse>>(featuredProducts)
            };
        }, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);

    public async Task<PagedResponse<SurfaceApplicationResponse>> GetPagedSurfacesAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _contentRepository.GetPagedSurfacesAsync(request, ct);
        return PagedResponse<SurfaceApplicationResponse>.Create(_mapper.Map<List<SurfaceApplicationResponse>>(items), totalRecords, request.PageNumber, request.PageSize);
    }

    public async Task<SurfaceDetailResponse> GetSurfaceBySlugAsync(string slug, CancellationToken ct = default)
    {
        var surfVersion = await _cache.GetVersionAsync(CacheKeys.SurfacesListVersion, ct);
        var prodVersion = await _cache.GetVersionAsync(CacheKeys.ProductsListVersion, ct);
        var cacheKey = $"{CacheKeys.SurfaceBySlug(slug)}:sv{surfVersion}:pv{prodVersion}";
        var cached = await _cache.GetAsync<SurfaceDetailResponse>(cacheKey, ct);
        if (cached != null) return cached;

        var surface = await _contentRepository.GetSurfaceBySlugAsync(slug, activeOnly: true, ct)
            ?? throw new NotFoundException("Surface application not found.");

        var allActiveProducts = await _productRepository.GetActiveForShowroomAsync(null, null, ct);
        var matchingProducts = allActiveProducts
            .Where(p => JsonMappingHelper.ParseList(p.ApplicationsJson)
                .Any(a => a.Equals(surface.Name, StringComparison.OrdinalIgnoreCase)))
            .ToList();

        var relatedCategories = matchingProducts
            .Where(p => p.Category != null)
            .Select(p => p.Category!)
            .DistinctBy(c => c.Id)
            .Select(c =>
            {
                var dto = _mapper.Map<CategoryResponse>(c);
                dto.ProductCount = matchingProducts.Count(p => p.CategoryId == c.Id);
                return dto;
            })
            .ToList();

        var detail = new SurfaceDetailResponse
        {
            Surface = _mapper.Map<SurfaceApplicationResponse>(surface),
            Products = _mapper.Map<List<ProductResponse>>(matchingProducts),
            RelatedCategories = relatedCategories
        };

        await _cache.SetAsync(cacheKey, detail, TimeSpan.FromMinutes(10), TimeSpan.FromMinutes(3), ct);
        return detail;
    }

    public async Task<SurfaceApplicationResponse> UpdateSurfaceAsync(int id, UpdateSurfaceRequest request, CancellationToken ct = default)
    {
        var s = await _contentRepository.GetSurfaceByIdAsync(id, ct)
            ?? throw new NotFoundException("Surface application not found.");

        var oldSlug = s.Slug;
        _mapper.Map(request, s);
        s.Name = request.Name.Trim();
        s.Slug = string.IsNullOrWhiteSpace(request.Slug) ? JsonMappingHelper.Slugify(request.Name) : JsonMappingHelper.Slugify(request.Slug);
        s.Tagline = (request.Tagline ?? string.Empty).Trim();
        s.Description = (request.Description ?? string.Empty).Trim();
        s.ImageUrl = (request.ImageUrl ?? string.Empty).Trim();
        s.Scene360Id = (request.Scene360Id ?? string.Empty).Trim();

        await _contentRepository.UpdateSurfaceAsync(s, ct);
        await _cache.RemoveAsync(CacheKeys.SurfaceBySlug(oldSlug), ct);
        await _cache.RemoveAsync(CacheKeys.SurfaceBySlug(s.Slug), ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        await _cache.IncrementVersionAsync(CacheKeys.SurfacesListVersion, ct);
        return _mapper.Map<SurfaceApplicationResponse>(s);
    }

    public async Task<UnifiedSearchResponse> UnifiedSearchAsync(string? query, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(query))
            return new UnifiedSearchResponse(string.Empty, 0, new List<SearchResultItemResponse>());

        var term = query.Trim();
        var products = await _productRepository.GetActiveForShowroomAsync(null, null, ct);
        var matchedProducts = products
            .Where(p => p.Name.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || p.ProductCode.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || p.ShortDescription.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || p.Dimensions.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || (p.Category?.Name.Contains(term, StringComparison.OrdinalIgnoreCase) ?? false))
            .Select(p => new SearchResultItemResponse(
                "Product", p.Id, p.Name, p.ShortDescription, p.ProductCode, p.Slug, p.PrimaryImageUrl,
                p.Category?.Name ?? string.Empty, $"/products/{p.Slug}"));

        var services = await _serviceRepository.GetAllAsync(activeOnly: true, ct);
        var matchedServices = services
            .Where(s => s.Title.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || s.ServiceCode.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || s.ServiceType.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || s.Summary.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || s.Description.Contains(term, StringComparison.OrdinalIgnoreCase)
                        || term.Contains("pacard", StringComparison.OrdinalIgnoreCase))
            .Select(s => new SearchResultItemResponse(
                "PACARD Service", s.Id, s.Title, s.Summary, s.ServiceCode, s.Slug, s.ImageUrl,
                s.ServiceType, $"/services#{s.Slug}"));

        var combined = matchedProducts.Concat(matchedServices).ToList();
        return new UnifiedSearchResponse(term, combined.Count, combined);
    }

    public async Task<TileFeature> CreateFeatureAsync(TileFeature feature, CancellationToken ct = default)
    {
        var created = await _contentRepository.AddFeatureAsync(feature, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        return created;
    }

    public async Task<TileFeature> UpdateFeatureAsync(int id, TileFeature input, CancellationToken ct = default)
    {
        var f = await _contentRepository.GetFeatureByIdAsync(id, ct) ?? throw new NotFoundException("Feature not found.");
        f.Title = input.Title; f.Description = input.Description; f.TechnicalNote = input.TechnicalNote;
        f.IconName = input.IconName; f.DisplayOrder = input.DisplayOrder; f.IsActive = input.IsActive;
        await _contentRepository.UpdateFeatureAsync(f, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        return f;
    }

    public async Task DeleteFeatureAsync(int id, CancellationToken ct = default)
    {
        var f = await _contentRepository.GetFeatureByIdAsync(id, ct) ?? throw new NotFoundException("Feature not found.");
        await _contentRepository.DeleteFeatureAsync(f, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
    }

    public async Task<AchievementStat> CreateAchievementAsync(AchievementStat stat, CancellationToken ct = default)
    {
        var created = await _contentRepository.AddAchievementAsync(stat, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        return created;
    }

    public async Task<AchievementStat> UpdateAchievementAsync(int id, AchievementStat input, CancellationToken ct = default)
    {
        var s = await _contentRepository.GetAchievementByIdAsync(id, ct) ?? throw new NotFoundException("Achievement not found.");
        s.Label = input.Label; s.NumericValue = input.NumericValue; s.Suffix = input.Suffix;
        s.Description = input.Description; s.IconName = input.IconName;
        s.DisplayOrder = input.DisplayOrder; s.IsActive = input.IsActive;
        await _contentRepository.UpdateAchievementAsync(s, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        return s;
    }

    public async Task DeleteAchievementAsync(int id, CancellationToken ct = default)
    {
        var s = await _contentRepository.GetAchievementByIdAsync(id, ct) ?? throw new NotFoundException("Achievement not found.");
        await _contentRepository.DeleteAchievementAsync(s, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
    }

    public async Task<PagedResponse<TileFeature>> GetPagedFeaturesAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _contentRepository.GetPagedFeaturesAsync(request, ct);
        return PagedResponse<TileFeature>.Create(items, totalRecords, request.PageNumber, request.PageSize);
    }

    public async Task<PagedResponse<AchievementStat>> GetPagedAchievementsAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _contentRepository.GetPagedAchievementsAsync(request, ct);
        return PagedResponse<AchievementStat>.Create(items, totalRecords, request.PageNumber, request.PageSize);
    }

    public async Task<PagedResponse<HeroBanner>> GetPagedBannersAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _contentRepository.GetPagedBannersAsync(request, ct);
        return PagedResponse<HeroBanner>.Create(items, totalRecords, request.PageNumber, request.PageSize);
    }

    public async Task<HeroBanner> CreateBannerAsync(HeroBanner banner, CancellationToken ct = default)
    {
        var created = await _contentRepository.AddBannerAsync(banner, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        return created;
    }

    public async Task<HeroBanner> UpdateBannerAsync(int id, HeroBanner input, CancellationToken ct = default)
    {
        var b = await _contentRepository.GetBannerByIdAsync(id, ct) ?? throw new NotFoundException("Banner not found.");
        b.Title = input.Title; b.Subtitle = input.Subtitle; b.Description = input.Description;
        b.ImageUrl = input.ImageUrl; b.PrimaryCtaText = input.PrimaryCtaText; b.PrimaryCtaLink = input.PrimaryCtaLink;
        b.SecondaryCtaText = input.SecondaryCtaText; b.SecondaryCtaLink = input.SecondaryCtaLink;
        b.DisplayOrder = input.DisplayOrder; b.IsActive = input.IsActive;
        await _contentRepository.UpdateBannerAsync(b, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
        return b;
    }

    public async Task DeleteBannerAsync(int id, CancellationToken ct = default)
    {
        var b = await _contentRepository.GetBannerByIdAsync(id, ct) ?? throw new NotFoundException("Banner not found.");
        await _contentRepository.DeleteBannerAsync(b, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
    }

    public async Task<PagedResponse<SiteContentBlock>> GetPagedContentBlocksAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _contentRepository.GetPagedContentBlocksAsync(request, ct);
        return PagedResponse<SiteContentBlock>.Create(items, totalRecords, request.PageNumber, request.PageSize);
    }

    public async Task<SiteContentBlock> GetContentBlockByKeyAsync(string key, CancellationToken ct = default)
    {
        var cacheKey = CacheKeys.ContentByKey(key);
        var cached = await _cache.GetAsync<SiteContentBlock>(cacheKey, ct);
        if (cached != null) return cached;

        var block = await _contentRepository.GetContentBlockByKeyAsync(key, ct)
            ?? throw new NotFoundException("Content section not found.");

        await _cache.SetAsync(cacheKey, block, TimeSpan.FromMinutes(15), TimeSpan.FromMinutes(5), ct);
        return block;
    }

    public async Task<SiteContentBlock> UpsertContentBlockAsync(string key, SiteContentBlock input, CancellationToken ct = default)
    {
        var block = await _contentRepository.UpsertContentBlockAsync(key, input, ct);
        await InvalidateHomeAndKeyAsync(CacheKeys.ContentByKey(key), ct);
        return block;
    }

    public async Task<PagedResponse<AdminAuthAuditLog>> GetPagedAuditLogsAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _contentRepository.GetPagedAuditLogsAsync(request, ct);
        return PagedResponse<AdminAuthAuditLog>.Create(items, totalRecords, request.PageNumber, request.PageSize);
    }

    public async Task<PagedResponse<EmailOutboxRecord>> GetPagedEmailOutboxAsync(PaginationRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _contentRepository.GetPagedEmailOutboxAsync(request, ct);
        return PagedResponse<EmailOutboxRecord>.Create(items, totalRecords, request.PageNumber, request.PageSize);
    }

    private async Task InvalidateHomeAndKeyAsync(string key, CancellationToken ct)
    {
        await _cache.RemoveAsync(key, ct);
        await _cache.RemoveAsync(CacheKeys.HomeShowroom, ct);
    }
}
