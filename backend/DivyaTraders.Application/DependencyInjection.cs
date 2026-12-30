using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.Mapping;
using DivyaTraders.Application.Services;
using DivyaTraders.Application.Validators;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace DivyaTraders.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddAutoMapper(cfg => cfg.AddMaps(typeof(ProductMappingProfile).Assembly));
        services.AddValidatorsFromAssemblyContaining<CreateProductRequestValidator>();

        services.AddScoped<IBusinessDivisionService, BusinessDivisionService>();
        services.AddScoped<IProductService, ProductService>();
        services.AddScoped<ICategoryService, CategoryService>();
        services.AddScoped<ICatalogService, CatalogService>();
        services.AddScoped<IPacardServiceManager, PacardServiceManager>();
        services.AddScoped<IInquiryService, InquiryService>();
        services.AddScoped<IDashboardService, DashboardService>();
        services.AddScoped<IShowroomService, ShowroomService>();

        return services;
    }
}
