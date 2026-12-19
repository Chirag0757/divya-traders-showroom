namespace DivyaTraders.Application.DTOs.Responses.PacardService;

public class PacardServiceResponse
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Slug { get; set; } = string.Empty;
    public string ServiceCode { get; set; } = string.Empty;
    public string ServiceType { get; set; } = string.Empty;
    public string Summary { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<string> Deliverables { get; set; } = new();
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int DisplayOrder { get; set; }
}
