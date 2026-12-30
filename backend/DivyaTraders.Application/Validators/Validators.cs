using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Enums;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Catalog;
using DivyaTraders.Application.DTOs.Requests.Category;
using DivyaTraders.Application.DTOs.Requests.Division;
using DivyaTraders.Application.DTOs.Requests.Inquiry;
using DivyaTraders.Application.DTOs.Requests.PacardService;
using DivyaTraders.Application.DTOs.Requests.Product;
using FluentValidation;

namespace DivyaTraders.Application.Validators;

public class PaginationRequestValidator : AbstractValidator<PaginationRequest>
{
    public PaginationRequestValidator()
    {
        RuleFor(x => x.PageNumber).GreaterThan(0).WithMessage("PageNumber must be greater than zero.");
        RuleFor(x => x.PageSize).InclusiveBetween(1, PaginationRequest.MaxPageSize)
            .WithMessage($"PageSize must be between 1 and {PaginationRequest.MaxPageSize}.");
        RuleFor(x => x.SortDirection)
            .Must(d => string.IsNullOrWhiteSpace(d) || d.Equals("ASC", StringComparison.OrdinalIgnoreCase) || d.Equals("DESC", StringComparison.OrdinalIgnoreCase))
            .WithMessage("SortDirection must be either ASC or DESC.");
    }
}

public class GetBusinessDivisionsRequestValidator : AbstractValidator<GetBusinessDivisionsRequest>
{
    public GetBusinessDivisionsRequestValidator()
    {
        Include(new PaginationRequestValidator());
        RuleFor(x => x.SortBy)
            .Must(s => string.IsNullOrWhiteSpace(s) || AllowedSortFields.BusinessDivision.Contains(s))
            .WithMessage($"SortBy must be one of: {string.Join(", ", AllowedSortFields.BusinessDivision)}");
    }
}

public class CreateBusinessDivisionRequestValidator : AbstractValidator<CreateBusinessDivisionRequest>
{
    public CreateBusinessDivisionRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Division name is required.").MaximumLength(120);
        RuleFor(x => x.Slug).MaximumLength(140);
        RuleFor(x => x.Tagline).MaximumLength(240);
        RuleFor(x => x.Description).MaximumLength(1500);
        RuleFor(x => x.ImageUrl).MaximumLength(500);
        RuleFor(x => x.ProductTemplateType).NotEmpty().MaximumLength(40);
    }
}

public class UpdateBusinessDivisionRequestValidator : AbstractValidator<UpdateBusinessDivisionRequest>
{
    public UpdateBusinessDivisionRequestValidator()
    {
        Include(new CreateBusinessDivisionRequestValidator());
    }
}

public class GetProductsRequestValidator : AbstractValidator<GetProductsRequest>
{
    public GetProductsRequestValidator()
    {
        Include(new PaginationRequestValidator());
        RuleFor(x => x.SortBy)
            .Must(s => string.IsNullOrWhiteSpace(s) || AllowedSortFields.Product.Contains(s))
            .WithMessage($"SortBy must be one of: {string.Join(", ", AllowedSortFields.Product)}");
    }
}

public class CreateProductRequestValidator : AbstractValidator<CreateProductRequest>
{
    public CreateProductRequestValidator()
    {
        RuleFor(x => x.CategoryId).GreaterThan(0).WithMessage("A valid CategoryId is required.");
        RuleFor(x => x.Name).NotEmpty().WithMessage("Product name is required.").MaximumLength(160);
        RuleFor(x => x.ProductCode).NotEmpty().WithMessage("ProductCode is required.").MaximumLength(60);
        RuleFor(x => x.Slug).MaximumLength(180);
        RuleFor(x => x.ShortDescription).MaximumLength(400);
        RuleFor(x => x.Description).MaximumLength(3000);
        RuleFor(x => x.PrimaryImageUrl).MaximumLength(500);
        RuleFor(x => x.Dimensions).MaximumLength(120);
        RuleFor(x => x.Thickness).MaximumLength(60);
        RuleFor(x => x.CartonCoverage).MaximumLength(120);
        RuleFor(x => x.DefaultScene360).MaximumLength(60);
    }
}

public class UpdateProductRequestValidator : AbstractValidator<UpdateProductRequest>
{
    public UpdateProductRequestValidator()
    {
        RuleFor(x => x.CategoryId).GreaterThan(0).WithMessage("A valid CategoryId is required.");
        RuleFor(x => x.Name).NotEmpty().WithMessage("Product name is required.").MaximumLength(160);
        RuleFor(x => x.ProductCode).NotEmpty().WithMessage("ProductCode is required.").MaximumLength(60);
        RuleFor(x => x.Slug).MaximumLength(180);
        RuleFor(x => x.ShortDescription).MaximumLength(400);
        RuleFor(x => x.Description).MaximumLength(3000);
        RuleFor(x => x.PrimaryImageUrl).MaximumLength(500);
        RuleFor(x => x.Dimensions).MaximumLength(120);
        RuleFor(x => x.Thickness).MaximumLength(60);
        RuleFor(x => x.CartonCoverage).MaximumLength(120);
        RuleFor(x => x.DefaultScene360).MaximumLength(60);
    }
}

public class GetCategoriesRequestValidator : AbstractValidator<GetCategoriesRequest>
{
    public GetCategoriesRequestValidator()
    {
        Include(new PaginationRequestValidator());
        RuleFor(x => x.SortBy)
            .Must(s => string.IsNullOrWhiteSpace(s) || AllowedSortFields.Category.Contains(s))
            .WithMessage($"SortBy must be one of: {string.Join(", ", AllowedSortFields.Category)}");
    }
}

public class CreateCategoryRequestValidator : AbstractValidator<CreateCategoryRequest>
{
    public CreateCategoryRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Category name is required.").MaximumLength(120);
        RuleFor(x => x.Slug).MaximumLength(140);
        RuleFor(x => x.Description).MaximumLength(1000);
        RuleFor(x => x.ImageUrl).MaximumLength(500);
    }
}

public class UpdateCategoryRequestValidator : AbstractValidator<UpdateCategoryRequest>
{
    public UpdateCategoryRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Category name is required.").MaximumLength(120);
        RuleFor(x => x.Slug).MaximumLength(140);
        RuleFor(x => x.Description).MaximumLength(1000);
        RuleFor(x => x.ImageUrl).MaximumLength(500);
    }
}

public class GetCatalogsRequestValidator : AbstractValidator<GetCatalogsRequest>
{
    public GetCatalogsRequestValidator()
    {
        Include(new PaginationRequestValidator());
        RuleFor(x => x.SortBy)
            .Must(s => string.IsNullOrWhiteSpace(s) || AllowedSortFields.Catalog.Contains(s))
            .WithMessage($"SortBy must be one of: {string.Join(", ", AllowedSortFields.Catalog)}");
    }
}

public class CreateCatalogRequestValidator : AbstractValidator<CreateCatalogRequest>
{
    public CreateCatalogRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessage("Catalog title is required.").MaximumLength(160);
        RuleFor(x => x.Edition).MaximumLength(60);
        RuleFor(x => x.Description).MaximumLength(600);
        RuleFor(x => x.CategoryTag).MaximumLength(80);
        RuleFor(x => x.PageCount).GreaterThanOrEqualTo(0);
    }
}

public class UpdateCatalogRequestValidator : AbstractValidator<UpdateCatalogRequest>
{
    public UpdateCatalogRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessage("Catalog title is required.").MaximumLength(160);
        RuleFor(x => x.Edition).MaximumLength(60);
        RuleFor(x => x.Description).MaximumLength(600);
        RuleFor(x => x.CategoryTag).MaximumLength(80);
        RuleFor(x => x.PageCount).GreaterThanOrEqualTo(0);
    }
}

public class CreatePacardServiceRequestValidator : AbstractValidator<CreatePacardServiceRequest>
{
    public CreatePacardServiceRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(160);
        RuleFor(x => x.ServiceCode).NotEmpty().MaximumLength(50);
        RuleFor(x => x.ServiceType).MaximumLength(80);
        RuleFor(x => x.Summary).MaximumLength(400);
        RuleFor(x => x.Description).MaximumLength(2500);
    }
}

public class UpdatePacardServiceRequestValidator : AbstractValidator<UpdatePacardServiceRequest>
{
    public UpdatePacardServiceRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().MaximumLength(160);
        RuleFor(x => x.ServiceCode).NotEmpty().MaximumLength(50);
        RuleFor(x => x.ServiceType).MaximumLength(80);
        RuleFor(x => x.Summary).MaximumLength(400);
        RuleFor(x => x.Description).MaximumLength(2500);
    }
}

public class CreateProductInquiryRequestValidator : AbstractValidator<CreateProductInquiryRequest>
{
    public CreateProductInquiryRequestValidator()
    {
        RuleFor(x => x.ProductId).GreaterThan(0);
        RuleFor(x => x.CustomerName).NotEmpty().MaximumLength(120);
        RuleFor(x => x.CustomerEmail).NotEmpty().EmailAddress().MaximumLength(160);
        RuleFor(x => x.CustomerPhone)
            .NotEmpty().WithMessage("Phone number is required.")
            .MaximumLength(40)
            .Must(p => p != null && p.Any(char.IsDigit))
            .WithMessage("A valid phone number is required.");
        RuleFor(x => x.CompanyName).MaximumLength(160);
        RuleFor(x => x.Message).MaximumLength(2000);
    }
}

public class CreateContactRequestValidator : AbstractValidator<CreateContactRequest>
{
    public CreateContactRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(120);
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(160);
        RuleFor(x => x.Phone)
            .NotEmpty().WithMessage("Phone number is required.")
            .MaximumLength(40)
            .Must(p => p != null && p.Any(char.IsDigit))
            .WithMessage("A valid phone number is required.");
        RuleFor(x => x.Subject).NotEmpty().MaximumLength(180);
        RuleFor(x => x.Message).NotEmpty().MaximumLength(2500);
    }
}

public class UpdateStatusRequestValidator : AbstractValidator<UpdateStatusRequest>
{
    public UpdateStatusRequestValidator()
    {
        RuleFor(x => x.Status).NotEmpty().MaximumLength(30)
            .Must(s => ContactStatuses.Allowed.Contains(s))
            .WithMessage($"Status must be one of: {string.Join(", ", ContactStatuses.Allowed)}");
        RuleFor(x => x.AdminNotes).MaximumLength(1000);
    }
}
