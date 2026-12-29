using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Logging;

using DivyaTraders.Application.Interfaces.Services;
namespace DivyaTraders.Infrastructure.Caching;

public class RedisCacheService : ICacheService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private static readonly TimeSpan DefaultAbsoluteExpiration = TimeSpan.FromMinutes(10);
    private static readonly TimeSpan DefaultSlidingExpiration = TimeSpan.FromMinutes(3);

    private readonly IDistributedCache _cache;
    private readonly ILogger<RedisCacheService> _logger;

    public RedisCacheService(IDistributedCache cache, ILogger<RedisCacheService> logger)
    {
        _cache = cache;
        _logger = logger;
    }

    public async Task<T?> GetAsync<T>(string key, CancellationToken ct = default)
    {
        try
        {
            var cached = await _cache.GetStringAsync(key, ct);
            if (string.IsNullOrEmpty(cached)) return default;
            return JsonSerializer.Deserialize<T>(cached, JsonOptions);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Cache read failed for key {CacheKey}. Falling back to database.", key);
            return default;
        }
    }

    public async Task SetAsync<T>(
        string key,
        T value,
        TimeSpan? absoluteExpiration = null,
        TimeSpan? slidingExpiration = null,
        CancellationToken ct = default)
    {
        try
        {
            var options = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = absoluteExpiration ?? DefaultAbsoluteExpiration,
                SlidingExpiration = slidingExpiration ?? DefaultSlidingExpiration
            };
            var payload = JsonSerializer.Serialize(value, JsonOptions);
            await _cache.SetStringAsync(key, payload, options, ct);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Cache write failed for key {CacheKey}. Continuing without cache.", key);
        }
    }

    public async Task RemoveAsync(string key, CancellationToken ct = default)
    {
        try
        {
            await _cache.RemoveAsync(key, ct);
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            throw;
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Cache invalidation failed for key {CacheKey}.", key);
        }
    }

    public async Task<T> GetOrSetAsync<T>(
        string key,
        Func<Task<T>> factory,
        TimeSpan? absoluteExpiration = null,
        TimeSpan? slidingExpiration = null,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var cached = await GetAsync<T>(key, ct);
        if (cached is not null)
        {
            return cached;
        }

        ct.ThrowIfCancellationRequested();
        var value = await factory();
        if (value is not null)
        {
            await SetAsync(key, value, absoluteExpiration, slidingExpiration, ct);
        }
        return value;
    }

    public async Task<string> GetVersionAsync(string versionKey, CancellationToken ct = default)
    {
        var version = await GetAsync<string>(versionKey, ct);
        if (!string.IsNullOrWhiteSpace(version)) return version;

        var initial = "1";
        await SetAsync(versionKey, initial, TimeSpan.FromDays(7), TimeSpan.FromDays(1), ct);
        return initial;
    }

    public async Task IncrementVersionAsync(string versionKey, CancellationToken ct = default)
    {
        var next = Guid.NewGuid().ToString("N")[..12];
        await SetAsync(versionKey, next, TimeSpan.FromDays(7), TimeSpan.FromDays(1), ct);
    }
}
