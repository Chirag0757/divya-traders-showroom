using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Category;
using DivyaTraders.Application.DTOs.Responses.Category;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoryController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoryController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpGet("GetAll")]
    public async Task<ActionResult<ApiResponse<PagedResponse<CategoryResponse>>>> GetAll([FromQuery] GetCategoriesRequest request, CancellationToken ct)
    {
        var result = await _categoryService.GetPagedAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<CategoryResponse>>.Ok(result, "Categories retrieved successfully."));
    }

    [HttpGet("GetById/{id:int}")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> GetById(int id, CancellationToken ct)
    {
        var result = await _categoryService.GetByIdAsync(id, ct);
        return Ok(ApiResponse<CategoryResponse>.Ok(result, "Category retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("Create")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> Create([FromBody] CreateCategoryRequest request, CancellationToken ct)
    {
        var created = await _categoryService.CreateAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<CategoryResponse>.Ok(created, "Category created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("Update/{id:int}")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> Update(int id, [FromBody] UpdateCategoryRequest request, CancellationToken ct)
    {
        var updated = await _categoryService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<CategoryResponse>.Ok(updated, "Category updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("Delete/{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(int id, CancellationToken ct)
    {
        await _categoryService.DeleteAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Category deleted successfully."));
    }
}
