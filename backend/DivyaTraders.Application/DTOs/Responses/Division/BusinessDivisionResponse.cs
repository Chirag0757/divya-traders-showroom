using DivyaTraders.Application.DTOs.Responses.Category;

namespace DivyaTraders.Application.DTOs.Responses.Division;

public class BusinessDivisionResponse
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
    public string IconName { get; set; } = "layers";
    public string ProductTemplateType { get; set; } = "generic-trade";
    public bool Show360ByDefault { get; set; }
    public string PrimarySpecLabel { get; set; } = "Specification";
    public string SecondarySpecLabel { get; set; } = "Configuration";
    public string TertiarySpecLabel { get; set; } = "Standard / Pack";
    public bool IsActive { get; set; }
    public bool IsFeatured { get; set; }
    public int DisplayOrder { get; set; }
    public int CategoryCount { get; set; }
    public int ProductCount { get; set; }
}

public class BusinessDivisionTreeResponse : BusinessDivisionResponse
{
    public List<CategoryResponse> Categories { get; set; } = new();
}
