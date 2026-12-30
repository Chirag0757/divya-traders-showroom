using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Application.DTOs.Responses.Dashboard;

namespace DivyaTraders.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IBusinessDivisionRepository _divisionRepository;
    private readonly IInquiryRepository _inquiryRepository;
    private readonly ICacheService _cache;

    public DashboardService(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository,
        IBusinessDivisionRepository divisionRepository,
        IInquiryRepository inquiryRepository,
        ICacheService cache)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _divisionRepository = divisionRepository;
        _inquiryRepository = inquiryRepository;
        _cache = cache;
    }

    public Task<DashboardStatsResponse> GetDashboardAsync(CancellationToken ct = default) =>
        _cache.GetOrSetAsync(CacheKeys.DashboardStats, async () =>
        {
            var totalProducts = await _productRepository.CountAsync(false, ct);
            var activeProducts = await _productRepository.CountAsync(true, ct);
            var totalCategories = await _categoryRepository.CountAsync(false, ct);
            var activeCategories = await _categoryRepository.CountAsync(true, ct);
            var totalDivisions = await _divisionRepository.CountAsync(false, ct);
            var activeDivisions = await _divisionRepository.CountAsync(true, ct);

            var inquiries = await _inquiryRepository.GetProductInquiriesAsync(null, ct);
            var contacts = await _inquiryRepository.GetContactRequestsAsync(null, ct);

            var sixMonthsAgo = new DateTime(DateTime.UtcNow.Year, DateTime.UtcNow.Month, 1, 0, 0, 0, DateTimeKind.Utc).AddMonths(-5);
            var monthly = Enumerable.Range(0, 6).Select(i =>
            {
                var dt = sixMonthsAgo.AddMonths(i);
                var label = dt.ToString("MMM yyyy");
                var piCount = inquiries.Count(x => x.CreatedAtUtc.Year == dt.Year && x.CreatedAtUtc.Month == dt.Month);
                var crCount = contacts.Count(x => x.CreatedAtUtc.Year == dt.Year && x.CreatedAtUtc.Month == dt.Month);
                return new MonthlyStatPoint(label, piCount, crCount);
            }).ToList();

            var productLookup = await _productRepository.GetAllLookupIgnoreFiltersAsync(ct);

            var byProduct = inquiries
                .GroupBy(i => i.ProductId)
                .Select(g =>
                {
                    productLookup.TryGetValue(g.Key, out var prod);
                    var name = prod?.Name ?? g.First().ProductNameSnapshot;
                    var code = prod?.ProductCode ?? g.First().ProductCodeSnapshot;
                    return new ProductChartPoint(name, code, g.Count());
                })
                .OrderByDescending(x => x.Count)
                .Take(8)
                .ToList();

            var topProducts = inquiries
                .GroupBy(i => i.ProductId)
                .Select(g =>
                {
                    productLookup.TryGetValue(g.Key, out var prod);
                    return new TopProductPoint(
                        g.Key,
                        prod?.Name ?? g.First().ProductNameSnapshot,
                        prod?.ProductCode ?? g.First().ProductCodeSnapshot,
                        prod?.Category?.Name ?? "Collection",
                        g.Count(),
                        g.Count(x => x.InquiryType.Contains("Sample", StringComparison.OrdinalIgnoreCase)));
                })
                .OrderByDescending(x => x.InquiryCount)
                .Take(5)
                .ToList();

            return new DashboardStatsResponse(
                totalProducts,
                activeProducts,
                totalCategories,
                activeCategories,
                totalDivisions,
                activeDivisions,
                inquiries.Count,
                inquiries.Count(i => i.Status == "New"),
                contacts.Count,
                contacts.Count(c => c.Status == "New"),
                monthly,
                byProduct,
                topProducts);
        }, TimeSpan.FromMinutes(2), TimeSpan.FromMinutes(1), ct);
}
