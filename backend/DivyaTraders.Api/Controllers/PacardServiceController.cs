using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.PacardService;
using DivyaTraders.Application.DTOs.Responses.PacardService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PacardServiceController : ControllerBase
{
    private readonly IPacardServiceManager _serviceManager;

    public PacardServiceController(IPacardServiceManager serviceManager)
    {
        _serviceManager = serviceManager;
    }

    [HttpGet("GetAll")]
    public async Task<ActionResult<ApiResponse<PagedResponse<PacardServiceResponse>>>> GetAll([FromQuery] GetPacardServicesRequest request, CancellationToken ct)
    {
        var result = await _serviceManager.GetPagedAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<PacardServiceResponse>>.Ok(result, "PACARD services retrieved successfully."));
    }

    [HttpGet("GetById/{id:int}")]
    public async Task<ActionResult<ApiResponse<PacardServiceResponse>>> GetById(int id, CancellationToken ct)
    {
        var result = await _serviceManager.GetByIdAsync(id, ct);
        return Ok(ApiResponse<PacardServiceResponse>.Ok(result, "PACARD service retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("Create")]
    public async Task<ActionResult<ApiResponse<PacardServiceResponse>>> Create([FromBody] CreatePacardServiceRequest request, CancellationToken ct)
    {
        var created = await _serviceManager.CreateAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<PacardServiceResponse>.Ok(created, "PACARD service created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("Update/{id:int}")]
    public async Task<ActionResult<ApiResponse<PacardServiceResponse>>> Update(int id, [FromBody] UpdatePacardServiceRequest request, CancellationToken ct)
    {
        var updated = await _serviceManager.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<PacardServiceResponse>.Ok(updated, "PACARD service updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("Delete/{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(int id, CancellationToken ct)
    {
        await _serviceManager.DeleteAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "PACARD service deleted successfully."));
    }
}
