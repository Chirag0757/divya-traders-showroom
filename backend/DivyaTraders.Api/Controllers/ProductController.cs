using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Product;
using DivyaTraders.Application.DTOs.Responses.Product;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/products")]
public class ProductController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<PagedResponse<ProductResponse>>>> GetAll([FromQuery] GetProductsRequest request, CancellationToken ct)
    {
        var result = await _productService.GetPagedAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<ProductResponse>>.Ok(result, "Products retrieved successfully."));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApiResponse<ProductResponse>>> GetById(int id, CancellationToken ct)
    {
        var result = await _productService.GetByIdAsync(id, ct);
        return Ok(ApiResponse<ProductResponse>.Ok(result, "Product retrieved successfully."));
    }

    [HttpGet("slug/{slug}")]
    public async Task<ActionResult<ApiResponse<ProductDetailResponse>>> GetBySlug(string slug, CancellationToken ct)
    {
        var result = await _productService.GetBySlugAsync(slug, ct);
        return Ok(ApiResponse<ProductDetailResponse>.Ok(result, "Product details retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<ProductResponse>>> Create([FromBody] CreateProductRequest request, CancellationToken ct)
    {
        var created = await _productService.CreateAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<ProductResponse>.Ok(created, "Product created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ApiResponse<ProductResponse>>> Update(int id, [FromBody] UpdateProductRequest request, CancellationToken ct)
    {
        var updated = await _productService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<ProductResponse>.Ok(updated, "Product updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPatch("{id:int}/visibility")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateVisibility(int id, [FromBody] UpdateProductVisibilityRequest request, CancellationToken ct)
    {
        var updated = await _productService.UpdateVisibilityAsync(id, request, ct);
        return Ok(ApiResponse<object>.Ok(updated, "Product visibility updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(int id, CancellationToken ct)
    {
        await _productService.DeleteAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Product soft-deleted successfully."));
    }
}
