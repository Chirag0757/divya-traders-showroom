using System.Threading.Channels;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Infrastructure.Caching;
using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Infrastructure.Persistence.Repositories;
using DivyaTraders.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace DivyaTraders.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? "Server=.;Database=DivyaTraders;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True";
        var databaseProvider = configuration["DatabaseProvider"];
        var useSqlite = string.Equals(databaseProvider, "Sqlite", StringComparison.OrdinalIgnoreCase)
            || (string.IsNullOrWhiteSpace(databaseProvider) && !connectionString.Contains("Server=", StringComparison.OrdinalIgnoreCase));

        services.AddDbContext<ApplicationDbContext>(options =>
        {
            if (useSqlite)
            {
                options.UseSqlite(connectionString);
            }
            else
            {
                options.UseSqlServer(connectionString, sql =>
                {
                    sql.MigrationsAssembly("DivyaTraders.Api");
                    sql.CommandTimeout(30);
                    sql.EnableRetryOnFailure(maxRetryCount: 3, maxRetryDelay: TimeSpan.FromSeconds(5), errorNumbersToAdd: null);
                });
            }
        });

        // Redis Distributed Cache (with graceful in-memory fallback when disabled/unconfigured)
        var redisConnectionString = configuration.GetConnectionString("Redis");
        var redisEnabled = bool.TryParse(configuration["Redis:Enabled"], out var enabled) && enabled;

        if (redisEnabled && !string.IsNullOrWhiteSpace(redisConnectionString))
        {
            services.AddStackExchangeRedisCache(options =>
            {
                options.Configuration = redisConnectionString;
                options.InstanceName = configuration["Redis:InstanceName"] ?? "DivyaTraders:";
            });
        }
        else
        {
            services.AddDistributedMemoryCache();
        }

        services.AddSingleton<ICacheService, RedisCacheService>();

        // Repositories
        services.AddScoped<IBusinessDivisionRepository, BusinessDivisionRepository>();
        services.AddScoped<IProductRepository, ProductRepository>();
        services.AddScoped<ICategoryRepository, CategoryRepository>();
        services.AddScoped<ICatalogRepository, CatalogRepository>();
        services.AddScoped<IPacardServiceRepository, PacardServiceRepository>();
        services.AddScoped<IInquiryRepository, InquiryRepository>();
        services.AddScoped<IContentRepository, ContentRepository>();

        // Infrastructure Services
        services.AddSingleton(Channel.CreateUnbounded<EmailJob>());
        services.AddScoped<IEmailQueueService, EmailQueueService>();
        services.AddHostedService<EmailWorkerService>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddSingleton<IPdfCatalogGenerator, PdfCatalogGeneratorService>();

        return services;
    }
}
