using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Product;
using DivyaTraders.Application.DTOs.Responses.Product;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet("GetAll")]
    public async Task<ActionResult<ApiResponse<PagedResponse<ProductResponse>>>> GetAll([FromQuery] GetProductsRequest request, CancellationToken ct)
    {
        var result = await _productService.GetPagedAsync(request, ct);
        return Ok(ApiResponse<PagedResponse<ProductResponse>>.Ok(result, "Products retrieved successfully."));
    }

    [HttpGet("GetById/{id:int}")]
    public async Task<ActionResult<ApiResponse<ProductResponse>>> GetById(int id, CancellationToken ct)
    {
        var result = await _productService.GetByIdAsync(id, ct);
        return Ok(ApiResponse<ProductResponse>.Ok(result, "Product retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("Create")]
    public async Task<ActionResult<ApiResponse<ProductResponse>>> Create([FromBody] CreateProductRequest request, CancellationToken ct)
    {
        var created = await _productService.CreateAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created,
            ApiResponse<ProductResponse>.Ok(created, "Product created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("Update/{id:int}")]
    public async Task<ActionResult<ApiResponse<ProductResponse>>> Update(int id, [FromBody] UpdateProductRequest request, CancellationToken ct)
    {
        var updated = await _productService.UpdateAsync(id, request, ct);
        return Ok(ApiResponse<ProductResponse>.Ok(updated, "Product updated successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("Delete/{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(int id, CancellationToken ct)
    {
        await _productService.DeleteAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Product deleted successfully."));
    }
}
