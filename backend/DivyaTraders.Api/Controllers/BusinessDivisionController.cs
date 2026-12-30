using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Division;
using DivyaTraders.Application.DTOs.Responses.Division;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/divisions")]
public class BusinessDivisionController : ControllerBase
{
    private readonly IBusinessDivisionService _divisionService;

    public BusinessDivisionController(IBusinessDivisionService divisionService)
    {
        _divisionService = divisionService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResponse<BusinessDivisionResponse>>>> GetAll(
        [FromQuery] GetBusinessDivisionsRequest request,
        CancellationToken ct)
    {
        var isAdmin = User.Identity?.IsAuthenticated == true && User.IsInRole(Roles.ShowroomAdmin);
        if (!isAdmin) request.IsActive = true;

        var result = await _divisionService.GetPagedAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<BusinessDivisionResponse>>.Ok(result, "Business divisions retrieved successfully."));
    }

    [HttpGet("tree")]
    public async Task<ActionResult<ApiResponse<List<BusinessDivisionTreeResponse>>>> GetTree(CancellationToken ct)
    {
        var result = await _divisionService.GetActiveTreeAsync(ct);
        return Ok(ApiResponse<List<BusinessDivisionTreeResponse>>.Ok(result, "Business division navigation tree retrieved successfully."));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<BusinessDivisionResponse>>> GetById(int id, CancellationToken ct)
    {
        var result = await _divisionService.GetByIdAsync(id, ct);
        return Ok(ApiResponse<BusinessDivisionResponse>.Ok(result, "Business division retrieved successfully."));
    }

    [HttpGet("slug/{slug}")]
    public async Task<ActionResult<ApiResponse<BusinessDivisionTreeResponse>>> GetBySlug(string slug, CancellationToken ct)
    {
        var result = await _divisionService.GetBySlugAsync(slug, ct);
        return Ok(ApiResponse<BusinessDivisionTreeResponse>.Ok(result, "Business division details retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<BusinessDivisionResponse>>> Create(
        [FromBody] CreateBusinessDivisionRequest request,
        CancellationToken ct)
    {
        var created = await _divisionService.CreateAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<BusinessDivisionResponse>.Ok(created, "Business division created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<BusinessDivisionResponse>>> Update(
        int id,
        [FromBody] UpdateBusinessDivisionRequest request,
        CancellationToken ct)
    {
        var updated = await _divisionService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<BusinessDivisionResponse>.Ok(updated, "Business division updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(int id, CancellationToken ct)
    {
        await _divisionService.DeleteAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Business division deleted successfully."));
    }
}
