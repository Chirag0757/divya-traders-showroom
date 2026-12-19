using DivyaTraders.Application.Common;

namespace DivyaTraders.Application.DTOs.Requests.PacardService;

public class CreatePacardServiceRequest
{
    public string Title { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string ServiceCode { get; set; } = string.Empty;
    public string ServiceType { get; set; } = "Architectural & Trade";
    public string Summary { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<string>? Deliverables { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class UpdatePacardServiceRequest
{
    public string Title { get; set; } = string.Empty;
    public string? Slug { get; set; }
    public string ServiceCode { get; set; } = string.Empty;
    public string ServiceType { get; set; } = "Architectural & Trade";
    public string Summary { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<string>? Deliverables { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int DisplayOrder { get; set; }
}

public class GetPacardServicesRequest : PaginationRequest
{
    public string? ServiceType { get; set; }
    public bool? IsActive { get; set; }
}
