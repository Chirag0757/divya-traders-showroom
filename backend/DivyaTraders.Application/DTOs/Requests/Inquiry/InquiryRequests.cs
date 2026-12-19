using DivyaTraders.Application.Common;

namespace DivyaTraders.Application.DTOs.Requests.Inquiry;

public class CreateProductInquiryRequest
{
    public int ProductId { get; set; }
    public string InquiryType { get; set; } = "Enquire About This Tile";
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerEmail { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public string ProjectType { get; set; } = "Residential";
    public string EstimatedAreaSqFt { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class CreateContactRequest
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Company { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class UpdateStatusRequest
{
    public string Status { get; set; } = string.Empty;
    public string? AdminNotes { get; set; }
}

public class GetProductInquiriesRequest : PaginationRequest
{
    public string? Status { get; set; }
    public int? ProductId { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}

public class GetContactRequestsRequest : PaginationRequest
{
    public string? Status { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}
