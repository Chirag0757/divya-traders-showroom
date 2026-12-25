using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Surface;
using DivyaTraders.Application.DTOs.Responses.Search;
using DivyaTraders.Application.DTOs.Responses.Surface;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/showroom")]
public class ShowroomController : ControllerBase
{
    private readonly IShowroomService _showroomService;

    public ShowroomController(IShowroomService showroomService)
    {
        _showroomService = showroomService;
    }

    [HttpGet("home")]
    public async Task<ActionResult<ApiResponse<object>>> GetHomeData(CancellationToken ct) =>
        Ok(ApiResponse<object>.Ok(await _showroomService.GetHomeDataAsync(ct), "Showroom home data retrieved successfully."));

    [HttpGet("search")]
    public async Task<ActionResult<ApiResponse<UnifiedSearchResponse>>> Search([FromQuery] string? q, CancellationToken ct) =>
        Ok(ApiResponse<UnifiedSearchResponse>.Ok(await _showroomService.UnifiedSearchAsync(q, ct), "Search results retrieved successfully."));

    // ==================== SURFACES ====================

    [HttpGet("surfaces")]
    public async Task<ActionResult<ApiResponse<PagedResponse<SurfaceApplicationResponse>>>> GetSurfaces(
        [FromQuery] PaginationRequest request,
        [FromQuery] bool? isActive,
        CancellationToken ct)
    {
        var isAdmin = User.Identity?.IsAuthenticated == true && User.IsInRole(Roles.ShowroomAdmin);
        var activeFilter = isAdmin ? isActive : true;
        return Ok(ApiResponse<PagedResponse<SurfaceApplicationResponse>>.Ok(
            await _showroomService.GetPagedSurfacesAsync(request, activeFilter, ct),
            "Surfaces retrieved successfully."));
    }

    [HttpGet("surfaces/{slug}")]
    public async Task<ActionResult<ApiResponse<SurfaceDetailResponse>>> GetSurfaceBySlug(
        string slug,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken ct = default) =>
        Ok(ApiResponse<SurfaceDetailResponse>.Ok(await _showroomService.GetSurfaceBySlugAsync(slug, pageNumber, pageSize, ct), "Surface details retrieved successfully."));

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("surfaces")]
    public async Task<ActionResult<ApiResponse<SurfaceApplicationResponse>>> CreateSurface([FromBody] CreateSurfaceRequest request, CancellationToken ct)
    {
        var created = await _showroomService.CreateSurfaceAsync(request, ct);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<SurfaceApplicationResponse>.Ok(created, "Surface created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("surfaces/{id:int}")]
    public async Task<ActionResult<ApiResponse<SurfaceApplicationResponse>>> UpdateSurface(int id, [FromBody] UpdateSurfaceRequest request, CancellationToken ct) =>
        Ok(ApiResponse<SurfaceApplicationResponse>.Ok(await _showroomService.UpdateSurfaceAsync(id, request, ct), "Surface updated successfully."));

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("surfaces/{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteSurface(int id, CancellationToken ct)
    {
        await _showroomService.DeleteSurfaceAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Surface deleted."));
    }

    // ==================== BANNERS ====================

    [HttpGet("banners")]
    public async Task<ActionResult<ApiResponse<PagedResponse<HeroBanner>>>> GetBanners(
        [FromQuery] PaginationRequest request,
        [FromQuery] bool? isActive,
        CancellationToken ct)
    {
        // Public callers only ever see active banners; authenticated admins may query all or filter by isActive
        var isAdmin = User.Identity?.IsAuthenticated == true && User.IsInRole(Roles.ShowroomAdmin);
        var activeFilter = isAdmin ? isActive : true;
        return Ok(ApiResponse<PagedResponse<HeroBanner>>.Ok(
            await _showroomService.GetPagedBannersAsync(request, activeFilter, ct),
            "Banners retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("banners")]
    public async Task<ActionResult<ApiResponse<HeroBanner>>> CreateBanner([FromBody] HeroBanner banner, CancellationToken ct)
    {
        var created = await _showroomService.CreateBannerAsync(banner, ct);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<HeroBanner>.Ok(created, "Banner created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("banners/{id:int}")]
    public async Task<ActionResult<ApiResponse<HeroBanner>>> UpdateBanner(int id, [FromBody] HeroBanner input, CancellationToken ct) =>
        Ok(ApiResponse<HeroBanner>.Ok(await _showroomService.UpdateBannerAsync(id, input, ct), "Banner updated successfully."));

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("banners/{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteBanner(int id, CancellationToken ct)
    {
        await _showroomService.DeleteBannerAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Banner removed."));
    }

    // ==================== ACHIEVEMENTS ====================

    [HttpGet("achievements")]
    public async Task<ActionResult<ApiResponse<PagedResponse<AchievementStat>>>> GetAchievements(
        [FromQuery] PaginationRequest request,
        [FromQuery] bool? isActive,
        CancellationToken ct)
    {
        var isAdmin = User.Identity?.IsAuthenticated == true && User.IsInRole(Roles.ShowroomAdmin);
        var activeFilter = isAdmin ? isActive : true;
        return Ok(ApiResponse<PagedResponse<AchievementStat>>.Ok(
            await _showroomService.GetPagedAchievementsAsync(request, activeFilter, ct),
            "Achievements retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("achievements")]
    public async Task<ActionResult<ApiResponse<AchievementStat>>> CreateAchievement([FromBody] AchievementStat stat, CancellationToken ct)
    {
        var created = await _showroomService.CreateAchievementAsync(stat, ct);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<AchievementStat>.Ok(created, "Achievement created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("achievements/{id:int}")]
    public async Task<ActionResult<ApiResponse<AchievementStat>>> UpdateAchievement(int id, [FromBody] AchievementStat input, CancellationToken ct) =>
        Ok(ApiResponse<AchievementStat>.Ok(await _showroomService.UpdateAchievementAsync(id, input, ct), "Achievement updated successfully."));

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("achievements/{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteAchievement(int id, CancellationToken ct)
    {
        await _showroomService.DeleteAchievementAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Achievement deleted."));
    }

    // ==================== TILE FEATURES ====================

    [HttpGet("features")]
    public async Task<ActionResult<ApiResponse<PagedResponse<TileFeature>>>> GetFeatures(
        [FromQuery] PaginationRequest request,
        [FromQuery] bool? isActive,
        CancellationToken ct)
    {
        var isAdmin = User.Identity?.IsAuthenticated == true && User.IsInRole(Roles.ShowroomAdmin);
        var activeFilter = isAdmin ? isActive : true;
        return Ok(ApiResponse<PagedResponse<TileFeature>>.Ok(
            await _showroomService.GetPagedFeaturesAsync(request, activeFilter, ct),
            "Features retrieved successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPost("features")]
    public async Task<ActionResult<ApiResponse<TileFeature>>> CreateFeature([FromBody] TileFeature feature, CancellationToken ct)
    {
        var created = await _showroomService.CreateFeatureAsync(feature, ct);
        return StatusCode(StatusCodes.Status201Created, ApiResponse<TileFeature>.Ok(created, "Feature created successfully."));
    }

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("features/{id:int}")]
    public async Task<ActionResult<ApiResponse<TileFeature>>> UpdateFeature(int id, [FromBody] TileFeature input, CancellationToken ct) =>
        Ok(ApiResponse<TileFeature>.Ok(await _showroomService.UpdateFeatureAsync(id, input, ct), "Feature updated successfully."));

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpDelete("features/{id:int}")]
    public async Task<ActionResult<ApiResponse<object?>>> DeleteFeature(int id, CancellationToken ct)
    {
        await _showroomService.DeleteFeatureAsync(id, ct);
        return Ok(ApiResponse<object?>.Ok(null, "Feature deleted."));
    }

    // ==================== CONTENT BLOCKS ====================

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpGet("content")]
    public async Task<ActionResult<ApiResponse<PagedResponse<SiteContentBlock>>>> GetAllContentBlocks([FromQuery] PaginationRequest request, CancellationToken ct) =>
        Ok(ApiResponse<PagedResponse<SiteContentBlock>>.Ok(await _showroomService.GetPagedContentBlocksAsync(request, ct), "Content blocks retrieved successfully."));

    [HttpGet("content/{key}")]
    public async Task<ActionResult<ApiResponse<SiteContentBlock>>> GetContentBlock(string key, CancellationToken ct) =>
        Ok(ApiResponse<SiteContentBlock>.Ok(await _showroomService.GetContentBlockByKeyAsync(key, ct), "Content block retrieved successfully."));

    [Authorize(Roles = Roles.ShowroomAdmin)]
    [HttpPut("content/{key}")]
    public async Task<ActionResult<ApiResponse<SiteContentBlock>>> UpsertContentBlock(string key, [FromBody] SiteContentBlock input, CancellationToken ct) =>
        Ok(ApiResponse<SiteContentBlock>.Ok(await _showroomService.UpsertContentBlockAsync(key, input, ct), "Content block saved successfully."));
}
