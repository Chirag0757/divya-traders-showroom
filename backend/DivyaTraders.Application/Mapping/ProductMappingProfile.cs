using AutoMapper;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Product;
using DivyaTraders.Application.DTOs.Responses.Product;

namespace DivyaTraders.Application.Mapping;

public class ProductMappingProfile : Profile
{
    public ProductMappingProfile()
    {
        CreateMap<Product, ProductResponse>()
            .ForMember(d => d.CategoryName, o => o.MapFrom(s => s.Category != null ? s.Category.Name : string.Empty))
            .ForMember(d => d.CategorySlug, o => o.MapFrom(s => s.Category != null ? s.Category.Slug : string.Empty))
            .ForMember(d => d.BusinessDivisionId, o => o.MapFrom(s => s.Category != null ? s.Category.BusinessDivisionId : null))
            .ForMember(d => d.BusinessDivisionName, o => o.MapFrom(s => s.Category != null && s.Category.BusinessDivision != null ? s.Category.BusinessDivision.Name : string.Empty))
            .ForMember(d => d.BusinessDivisionSlug, o => o.MapFrom(s => s.Category != null && s.Category.BusinessDivision != null ? s.Category.BusinessDivision.Slug : string.Empty))
            .ForMember(d => d.ProductTemplateType, o => o.MapFrom(s => s.Category != null && s.Category.BusinessDivision != null ? s.Category.BusinessDivision.ProductTemplateType : "tile"))
            .ForMember(d => d.PrimarySpecLabel, o => o.MapFrom(s => s.Category != null && s.Category.BusinessDivision != null ? s.Category.BusinessDivision.PrimarySpecLabel : "Dimensions"))
            .ForMember(d => d.SecondarySpecLabel, o => o.MapFrom(s => s.Category != null && s.Category.BusinessDivision != null ? s.Category.BusinessDivision.SecondarySpecLabel : "Thickness"))
            .ForMember(d => d.TertiarySpecLabel, o => o.MapFrom(s => s.Category != null && s.Category.BusinessDivision != null ? s.Category.BusinessDivision.TertiarySpecLabel : "Carton Coverage"))
            .ForMember(d => d.GalleryImages, o => o.MapFrom(s => JsonMappingHelper.ParseList(s.GalleryImagesJson)))
            .ForMember(d => d.Colors, o => o.MapFrom(s => JsonMappingHelper.ParseList(s.ColorsJson)))
            .ForMember(d => d.Finishes, o => o.MapFrom(s => JsonMappingHelper.ParseList(s.FinishesJson)))
            .ForMember(d => d.Specifications, o => o.MapFrom(s => JsonMappingHelper.ParseDict(s.SpecificationsJson)))
            .ForMember(d => d.Features, o => o.MapFrom(s => JsonMappingHelper.ParseList(s.FeaturesJson)))
            .ForMember(d => d.Applications, o => o.MapFrom(s => JsonMappingHelper.ParseList(s.ApplicationsJson)));

        CreateMap<Product, ProductListResponse>()
            .ForMember(d => d.CategoryName, o => o.MapFrom(s => s.Category != null ? s.Category.Name : string.Empty));

        CreateMap<CreateProductRequest, Product>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.Category, o => o.Ignore())
            .ForMember(d => d.Name, o => o.MapFrom(s => s.Name.Trim()))
            .ForMember(d => d.ProductCode, o => o.MapFrom(s => s.ProductCode.Trim().ToUpperInvariant()))
            .ForMember(d => d.ShortDescription, o => o.MapFrom(s => (s.ShortDescription ?? string.Empty).Trim()))
            .ForMember(d => d.Description, o => o.MapFrom(s => (s.Description ?? string.Empty).Trim()))
            .ForMember(d => d.PrimaryImageUrl, o => o.MapFrom(s => (s.PrimaryImageUrl ?? string.Empty).Trim()))
            .ForMember(d => d.Dimensions, o => o.MapFrom(s => (s.Dimensions ?? string.Empty).Trim()))
            .ForMember(d => d.Thickness, o => o.MapFrom(s => (s.Thickness ?? string.Empty).Trim()))
            .ForMember(d => d.CartonCoverage, o => o.MapFrom(s => (s.CartonCoverage ?? string.Empty).Trim()))
            .ForMember(d => d.Brand, o => o.MapFrom(s => (s.Brand ?? string.Empty).Trim()))
            .ForMember(d => d.BrochurePdfUrl, o => o.MapFrom(s => (s.BrochurePdfUrl ?? string.Empty).Trim()))
            .ForMember(d => d.ExternalUrl, o => o.MapFrom(s => (s.ExternalUrl ?? string.Empty).Trim()))
            .ForMember(d => d.DefaultScene360, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.DefaultScene360) ? "living-room" : s.DefaultScene360.Trim()))
            .ForMember(d => d.GalleryImagesJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.GalleryImages ?? new List<string>())))
            .ForMember(d => d.ColorsJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Colors ?? new List<string>())))
            .ForMember(d => d.FinishesJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Finishes ?? new List<string>())))
            .ForMember(d => d.SpecificationsJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Specifications ?? new Dictionary<string, string>())))
            .ForMember(d => d.FeaturesJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Features ?? new List<string>())))
            .ForMember(d => d.ApplicationsJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Applications ?? new List<string>())))
            .ForMember(d => d.IsDeleted, o => o.Ignore())
            .ForMember(d => d.DeletedAtUtc, o => o.Ignore())
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());

        CreateMap<UpdateProductRequest, Product>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.Category, o => o.Ignore())
            .ForMember(d => d.Name, o => o.MapFrom(s => s.Name.Trim()))
            .ForMember(d => d.ProductCode, o => o.MapFrom(s => s.ProductCode.Trim().ToUpperInvariant()))
            .ForMember(d => d.ShortDescription, o => o.MapFrom(s => (s.ShortDescription ?? string.Empty).Trim()))
            .ForMember(d => d.Description, o => o.MapFrom(s => (s.Description ?? string.Empty).Trim()))
            .ForMember(d => d.PrimaryImageUrl, o => o.MapFrom(s => (s.PrimaryImageUrl ?? string.Empty).Trim()))
            .ForMember(d => d.Dimensions, o => o.MapFrom(s => (s.Dimensions ?? string.Empty).Trim()))
            .ForMember(d => d.Thickness, o => o.MapFrom(s => (s.Thickness ?? string.Empty).Trim()))
            .ForMember(d => d.CartonCoverage, o => o.MapFrom(s => (s.CartonCoverage ?? string.Empty).Trim()))
            .ForMember(d => d.Brand, o => o.MapFrom(s => (s.Brand ?? string.Empty).Trim()))
            .ForMember(d => d.BrochurePdfUrl, o => o.MapFrom(s => (s.BrochurePdfUrl ?? string.Empty).Trim()))
            .ForMember(d => d.ExternalUrl, o => o.MapFrom(s => (s.ExternalUrl ?? string.Empty).Trim()))
            .ForMember(d => d.DefaultScene360, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.DefaultScene360) ? "living-room" : s.DefaultScene360.Trim()))
            .ForMember(d => d.GalleryImagesJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.GalleryImages ?? new List<string>())))
            .ForMember(d => d.ColorsJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Colors ?? new List<string>())))
            .ForMember(d => d.FinishesJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Finishes ?? new List<string>())))
            .ForMember(d => d.SpecificationsJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Specifications ?? new Dictionary<string, string>())))
            .ForMember(d => d.FeaturesJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Features ?? new List<string>())))
            .ForMember(d => d.ApplicationsJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Applications ?? new List<string>())))
            .ForMember(d => d.IsDeleted, o => o.Ignore())
            .ForMember(d => d.DeletedAtUtc, o => o.Ignore())
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());
    }
}
