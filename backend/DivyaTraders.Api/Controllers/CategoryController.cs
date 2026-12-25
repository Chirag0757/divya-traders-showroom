using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Category;
using DivyaTraders.Application.DTOs.Responses.Category;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/categories")]
public class CategoryController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoryController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResponse<CategoryResponse>>>> GetAll([FromQuery] GetCategoriesRequest request, CancellationToken ct)
    {
        var result = await _categoryService.GetPagedAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<CategoryResponse>>.Ok(result, "Categories retrieved successfully."));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> GetById(int id, CancellationToken ct)
    {
        var result = await _categoryService.GetByIdAsync(id, ct);
        return Ok(ApiResponse<CategoryResponse>.Ok(result, "Category retrieved successfully."));
    }

    [HttpGet("slug/{slug}")]
    public async Task<ActionResult<ApiResponse<CategoryDetailResponse>>> GetBySlug(
        string slug,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 15,
        CancellationToken ct = default)
    {
        var result = await _categoryService.GetBySlugAsync(slug, pageNumber, pageSize, ct);
        return Ok(ApiResponse<CategoryDetailResponse>.Ok(result, "Category details retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> Create([FromBody] CreateCategoryRequest request, CancellationToken ct)
    {
        var created = await _categoryService.CreateAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<CategoryResponse>.Ok(created, "Category created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<CategoryResponse>>> Update(int id, [FromBody] UpdateCategoryRequest request, CancellationToken ct)
    {
        var updated = await _categoryService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<CategoryResponse>.Ok(updated, "Category updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(int id, CancellationToken ct)
    {
        await _categoryService.DeleteAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Category deleted successfully."));
    }
}
