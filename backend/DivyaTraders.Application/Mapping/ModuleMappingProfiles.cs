using AutoMapper;
using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Catalog;
using DivyaTraders.Application.DTOs.Requests.Category;
using DivyaTraders.Application.DTOs.Requests.Division;
using DivyaTraders.Application.DTOs.Requests.Inquiry;
using DivyaTraders.Application.DTOs.Requests.PacardService;
using DivyaTraders.Application.DTOs.Requests.Surface;
using DivyaTraders.Application.DTOs.Responses.Catalog;
using DivyaTraders.Application.DTOs.Responses.Category;
using DivyaTraders.Application.DTOs.Responses.Division;
using DivyaTraders.Application.DTOs.Responses.Inquiry;
using DivyaTraders.Application.DTOs.Responses.PacardService;
using DivyaTraders.Application.DTOs.Responses.Surface;

namespace DivyaTraders.Application.Mapping;

public class BusinessDivisionMappingProfile : Profile
{
    public BusinessDivisionMappingProfile()
    {
        CreateMap<BusinessDivision, BusinessDivisionResponse>()
            .ForMember(d => d.CategoryCount, o => o.Ignore())
            .ForMember(d => d.ProductCount, o => o.Ignore());

        CreateMap<BusinessDivision, BusinessDivisionTreeResponse>()
            .ForMember(d => d.CategoryCount, o => o.Ignore())
            .ForMember(d => d.ProductCount, o => o.Ignore())
            .ForMember(d => d.Categories, o => o.Ignore());

        CreateMap<CreateBusinessDivisionRequest, BusinessDivision>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.Categories, o => o.Ignore())
            .ForMember(d => d.Name, o => o.MapFrom(s => s.Name.Trim()))
            .ForMember(d => d.Tagline, o => o.MapFrom(s => (s.Tagline ?? string.Empty).Trim()))
            .ForMember(d => d.Description, o => o.MapFrom(s => (s.Description ?? string.Empty).Trim()))
            .ForMember(d => d.ImageUrl, o => o.MapFrom(s => (s.ImageUrl ?? string.Empty).Trim()))
            .ForMember(d => d.IconName, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.IconName) ? "layers" : s.IconName.Trim()))
            .ForMember(d => d.PrimarySpecLabel, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.PrimarySpecLabel) ? "Specification" : s.PrimarySpecLabel.Trim()))
            .ForMember(d => d.SecondarySpecLabel, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.SecondarySpecLabel) ? "Configuration" : s.SecondarySpecLabel.Trim()))
            .ForMember(d => d.TertiarySpecLabel, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.TertiarySpecLabel) ? "Standard / Pack" : s.TertiarySpecLabel.Trim()))
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());

        CreateMap<UpdateBusinessDivisionRequest, BusinessDivision>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.Categories, o => o.Ignore())
            .ForMember(d => d.Name, o => o.MapFrom(s => s.Name.Trim()))
            .ForMember(d => d.Tagline, o => o.MapFrom(s => (s.Tagline ?? string.Empty).Trim()))
            .ForMember(d => d.Description, o => o.MapFrom(s => (s.Description ?? string.Empty).Trim()))
            .ForMember(d => d.ImageUrl, o => o.MapFrom(s => (s.ImageUrl ?? string.Empty).Trim()))
            .ForMember(d => d.IconName, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.IconName) ? "layers" : s.IconName.Trim()))
            .ForMember(d => d.PrimarySpecLabel, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.PrimarySpecLabel) ? "Specification" : s.PrimarySpecLabel.Trim()))
            .ForMember(d => d.SecondarySpecLabel, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.SecondarySpecLabel) ? "Configuration" : s.SecondarySpecLabel.Trim()))
            .ForMember(d => d.TertiarySpecLabel, o => o.MapFrom(s => string.IsNullOrWhiteSpace(s.TertiarySpecLabel) ? "Standard / Pack" : s.TertiarySpecLabel.Trim()))
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());
    }
}

public class CategoryMappingProfile : Profile
{
    public CategoryMappingProfile()
    {
        CreateMap<Category, CategoryResponse>()
            .ForMember(d => d.BusinessDivisionName, o => o.MapFrom(s => s.BusinessDivision != null ? s.BusinessDivision.Name : string.Empty))
            .ForMember(d => d.BusinessDivisionSlug, o => o.MapFrom(s => s.BusinessDivision != null ? s.BusinessDivision.Slug : string.Empty))
            .ForMember(d => d.ProductTemplateType, o => o.MapFrom(s => s.BusinessDivision != null ? s.BusinessDivision.ProductTemplateType : "tile"))
            .ForMember(d => d.PrimarySpecLabel, o => o.MapFrom(s => s.BusinessDivision != null ? s.BusinessDivision.PrimarySpecLabel : "Dimensions"))
            .ForMember(d => d.SecondarySpecLabel, o => o.MapFrom(s => s.BusinessDivision != null ? s.BusinessDivision.SecondarySpecLabel : "Thickness"))
            .ForMember(d => d.TertiarySpecLabel, o => o.MapFrom(s => s.BusinessDivision != null ? s.BusinessDivision.TertiarySpecLabel : "Carton Coverage"))
            .ForMember(d => d.ProductCount, o => o.Ignore());

        CreateMap<CreateCategoryRequest, Category>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.BusinessDivision, o => o.Ignore())
            .ForMember(d => d.Products, o => o.Ignore())
            .ForMember(d => d.Name, o => o.MapFrom(s => s.Name.Trim()))
            .ForMember(d => d.Description, o => o.MapFrom(s => (s.Description ?? string.Empty).Trim()))
            .ForMember(d => d.ImageUrl, o => o.MapFrom(s => (s.ImageUrl ?? string.Empty).Trim()))
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());

        CreateMap<UpdateCategoryRequest, Category>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.BusinessDivision, o => o.Ignore())
            .ForMember(d => d.Products, o => o.Ignore())
            .ForMember(d => d.Name, o => o.MapFrom(s => s.Name.Trim()))
            .ForMember(d => d.Description, o => o.MapFrom(s => (s.Description ?? string.Empty).Trim()))
            .ForMember(d => d.ImageUrl, o => o.MapFrom(s => (s.ImageUrl ?? string.Empty).Trim()))
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());
    }
}

public class CatalogMappingProfile : Profile
{
    public CatalogMappingProfile()
    {
        CreateMap<CatalogDocument, CatalogResponse>();
        CreateMap<CreateCatalogRequest, CatalogDocument>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore());
        CreateMap<UpdateCatalogRequest, CatalogDocument>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore());
    }
}

public class PacardServiceMappingProfile : Profile
{
    public PacardServiceMappingProfile()
    {
        CreateMap<PacardService, PacardServiceResponse>()
            .ForMember(d => d.Deliverables, o => o.MapFrom(s => JsonMappingHelper.ParseList(s.DeliverablesJson)));

        CreateMap<CreatePacardServiceRequest, PacardService>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.Title, o => o.MapFrom(s => s.Title.Trim()))
            .ForMember(d => d.ServiceCode, o => o.MapFrom(s => s.ServiceCode.Trim().ToUpperInvariant()))
            .ForMember(d => d.DeliverablesJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Deliverables ?? new List<string>())))
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());

        CreateMap<UpdatePacardServiceRequest, PacardService>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.Title, o => o.MapFrom(s => s.Title.Trim()))
            .ForMember(d => d.ServiceCode, o => o.MapFrom(s => s.ServiceCode.Trim().ToUpperInvariant()))
            .ForMember(d => d.DeliverablesJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.Deliverables ?? new List<string>())))
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());
    }
}

public class SurfaceMappingProfile : Profile
{
    public SurfaceMappingProfile()
    {
        CreateMap<SurfaceApplication, SurfaceApplicationResponse>()
            .ForMember(d => d.RecommendedSpecs, o => o.MapFrom(s => JsonMappingHelper.ParseList(s.RecommendedSpecsJson)));

        CreateMap<UpdateSurfaceRequest, SurfaceApplication>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.RecommendedSpecsJson, o => o.MapFrom(s => JsonMappingHelper.Serialize(s.RecommendedSpecs ?? new List<string>())));
    }
}

public class InquiryMappingProfile : Profile
{
    public InquiryMappingProfile()
    {
        CreateMap<ProductInquiry, ProductInquiryResponse>();
        CreateMap<ContactRequest, ContactRequestResponse>();
        CreateMap<CreateProductInquiryRequest, ProductInquiry>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.ReferenceNumber, o => o.Ignore())
            .ForMember(d => d.ProductNameSnapshot, o => o.Ignore())
            .ForMember(d => d.ProductCodeSnapshot, o => o.Ignore())
            .ForMember(d => d.Status, o => o.Ignore())
            .ForMember(d => d.AdminNotes, o => o.Ignore())
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());

        CreateMap<CreateContactRequest, ContactRequest>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.ReferenceNumber, o => o.Ignore())
            .ForMember(d => d.Status, o => o.Ignore())
            .ForMember(d => d.AdminNotes, o => o.Ignore())
            .ForMember(d => d.CreatedAtUtc, o => o.Ignore())
            .ForMember(d => d.UpdatedAtUtc, o => o.Ignore());
    }
}
