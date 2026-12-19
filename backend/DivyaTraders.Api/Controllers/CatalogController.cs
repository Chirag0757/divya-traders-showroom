using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Catalog;
using DivyaTraders.Application.DTOs.Responses.Catalog;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/catalogs")]
public class CatalogController : ControllerBase
{
    private readonly ICatalogService _catalogService;
    private readonly IWebHostEnvironment _env;

    public CatalogController(ICatalogService catalogService, IWebHostEnvironment env)
    {
        _catalogService = catalogService;
        _env = env;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResponse<CatalogResponse>>>> GetAll([FromQuery] GetCatalogsRequest request, CancellationToken ct)
    {
        var result = await _catalogService.GetPagedAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<CatalogResponse>>.Ok(result, "Catalogs retrieved successfully."));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<CatalogResponse>>> GetById(int id, CancellationToken ct)
    {
        var result = await _catalogService.GetByIdAsync(id, ct);
        return Ok(ApiResponse<CatalogResponse>.Ok(result, "Catalog retrieved successfully."));
    }

    [HttpGet("{id:int}/download")]
    public async Task<IActionResult> Download(int id, CancellationToken ct)
    {
        var webRootDir = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var frontendPublicDir = Path.GetFullPath(Path.Combine(_env.ContentRootPath, "..", "..", "frontend", "public"));
        var (bytes, fileName) = await _catalogService.DownloadCatalogAsync(id, webRootDir, frontendPublicDir, ct);
        return File(bytes, "application/pdf", fileName);
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CatalogResponse>>> Create([FromBody] CreateCatalogRequest request, CancellationToken ct)
    {
        var created = await _catalogService.CreateAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<CatalogResponse>.Ok(created, "Catalog created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<CatalogResponse>>> Update(int id, [FromBody] UpdateCatalogRequest request, CancellationToken ct)
    {
        var updated = await _catalogService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<CatalogResponse>.Ok(updated, "Catalog updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(int id, CancellationToken ct)
    {
        await _catalogService.DeleteAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Catalog deleted successfully."));
    }
}
