using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.DTOs.Requests.Inquiry;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/inquiries")]
public class InquiriesController : ControllerBase
{
    private readonly IInquiryService _inquiryService;

    public InquiriesController(IInquiryService inquiryService)
    {
        _inquiryService = inquiryService;
    }

    [HttpPost("product")]
    public async Task<IActionResult> CreateProductInquiry([FromBody] CreateProductInquiryRequest request, CancellationToken ct)
    {
        var created = await _inquiryService.CreateProductInquiryAsync(request, ct);
        return CreatedAtAction(nameof(CreateProductInquiry), new { id = created.Id }, created);
    }

    [HttpPost("contact")]
    public async Task<IActionResult> CreateContactRequest([FromBody] CreateContactRequest request, CancellationToken ct)
    {
        var created = await _inquiryService.CreateContactRequestAsync(request, ct);
        return CreatedAtAction(nameof(CreateContactRequest), new { id = created.Id }, created);
    }
}
