using DivyaTraders.Application.Common;

namespace DivyaTraders.Application.DTOs.Requests.Division;

public class CreateBusinessDivisionRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string Tagline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string IconName { get; set; } = "layers";
    public string ProductTemplateType { get; set; } = "generic-trade";
    public bool Show360ByDefault { get; set; }
    public string PrimarySpecLabel { get; set; } = "Specification";
    public string SecondarySpecLabel { get; set; } = "Configuration";
    public string TertiarySpecLabel { get; set; } = "Standard / Pack";
    public bool IsActive { get; set; } = true;
    public bool IsFeatured { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class UpdateBusinessDivisionRequest : CreateBusinessDivisionRequest
{
}

public class GetBusinessDivisionsRequest : PaginationRequest
{
    public bool? IsActive { get; set; }
    public bool? IsFeatured { get; set; }
}
