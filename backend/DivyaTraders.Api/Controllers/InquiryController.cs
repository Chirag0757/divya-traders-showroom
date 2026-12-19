using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Inquiry;
using DivyaTraders.Application.DTOs.Responses.Inquiry;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InquiryController : ControllerBase
{
    private readonly IInquiryService _inquiryService;

    public InquiryController(IInquiryService inquiryService)
    {
        _inquiryService = inquiryService;
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpGet("GetAllProducts")]
    public async Task<ActionResult<ApiResponse<PagedResponse<ProductInquiryResponse>>>> GetAllProducts([FromQuery] GetProductInquiriesRequest request, CancellationToken ct)
    {
        var result = await _inquiryService.GetPagedProductInquiriesAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<ProductInquiryResponse>>.Ok(result, "Product inquiries retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpGet("GetAllContacts")]
    public async Task<ActionResult<ApiResponse<PagedResponse<ContactRequestResponse>>>> GetAllContacts([FromQuery] GetContactRequestsRequest request, CancellationToken ct)
    {
        var result = await _inquiryService.GetPagedContactRequestsAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<ContactRequestResponse>>.Ok(result, "Contact requests retrieved successfully."));
    }

    [HttpPost("CreateProductInquiry")]
    public async Task<ActionResult<ApiResponse<InquiryCreatedResponse>>> CreateProductInquiry([FromBody] CreateProductInquiryRequest request, CancellationToken ct)
    {
        var created = await _inquiryService.CreateProductInquiryAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<InquiryCreatedResponse>.Ok(created, created.Message));
    }

    [HttpPost("CreateContactRequest")]
    public async Task<ActionResult<ApiResponse<InquiryCreatedResponse>>> CreateContactRequest([FromBody] CreateContactRequest request, CancellationToken ct)
    {
        var created = await _inquiryService.CreateContactRequestAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<InquiryCreatedResponse>.Ok(created, created.Message));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("UpdateProductStatus/{id:int}")]
    public async Task<ActionResult<ApiResponse<ProductInquiryResponse>>> UpdateProductStatus(int id, [FromBody] UpdateStatusRequest request, CancellationToken ct)
    {
        var updated = await _inquiryService.UpdateProductInquiryStatusAsync(id, request, ct);
        return Ok(ApiResponse<ProductInquiryResponse>.Ok(updated, "Inquiry status updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("UpdateContactStatus/{id:int}")]
    public async Task<ActionResult<ApiResponse<ContactRequestResponse>>> UpdateContactStatus(int id, [FromBody] UpdateStatusRequest request, CancellationToken ct)
    {
        var updated = await _inquiryService.UpdateContactStatusAsync(id, request, ct);
        return Ok(ApiResponse<ContactRequestResponse>.Ok(updated, "Contact status updated successfully."));
    }
}
