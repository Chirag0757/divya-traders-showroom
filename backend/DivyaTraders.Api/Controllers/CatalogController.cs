using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Catalog;
using DivyaTraders.Application.DTOs.Responses.Catalog;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CatalogController : ControllerBase
{
    private readonly ICatalogService _catalogService;

    public CatalogController(ICatalogService catalogService)
    {
        _catalogService = catalogService;
    }

    [HttpGet("GetAll")]
    public async Task<ActionResult<ApiResponse<PagedResponse<CatalogResponse>>>> GetAll([FromQuery] GetCatalogsRequest request, CancellationToken ct)
    {
        var result = await _catalogService.GetPagedAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<CatalogResponse>>.Ok(result, "Catalogs retrieved successfully."));
    }

    [HttpGet("GetById/{id:int}")]
    public async Task<ActionResult<ApiResponse<CatalogResponse>>> GetById(int id, CancellationToken ct)
    {
        var result = await _catalogService.GetByIdAsync(id, ct);
        return Ok(ApiResponse<CatalogResponse>.Ok(result, "Catalog retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("Create")]
    public async Task<ActionResult<ApiResponse<CatalogResponse>>> Create([FromBody] CreateCatalogRequest request, CancellationToken ct)
    {
        var created = await _catalogService.CreateAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<CatalogResponse>.Ok(created, "Catalog created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("Update/{id:int}")]
    public async Task<ActionResult<ApiResponse<CatalogResponse>>> Update(int id, [FromBody] UpdateCatalogRequest request, CancellationToken ct)
    {
        var updated = await _catalogService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<CatalogResponse>.Ok(updated, "Catalog updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("Delete/{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(int id, CancellationToken ct)
    {
        await _catalogService.DeleteAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Catalog deleted successfully."));
    }
}
