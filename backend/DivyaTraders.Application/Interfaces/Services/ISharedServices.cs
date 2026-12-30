using DivyaTraders.Application.Common;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Auth;
using DivyaTraders.Application.DTOs.Requests.Surface;
using DivyaTraders.Application.DTOs.Responses.Auth;
using DivyaTraders.Application.DTOs.Responses.Dashboard;
using DivyaTraders.Application.DTOs.Responses.Search;
using DivyaTraders.Application.DTOs.Responses.Surface;

namespace DivyaTraders.Application.Interfaces.Services;

public interface IAuthService
{
    Task<AuthStepResult> InitiatePasswordLoginAsync(AdminLoginRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> DirectPasswordLoginAsync(AdminDirectLoginRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> VerifyOtpAsync(AdminVerifyOtpRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> ResendOtpAsync(AdminResendOtpRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> UpdateProfileAsync(int adminUserId, AdminUpdateProfileRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> ChangePasswordAsync(int adminUserId, AdminChangePasswordRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> ForgotPasswordAsync(AdminForgotPasswordRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> ResetPasswordAsync(AdminResetPasswordRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> VerifyResetEmailLocalAsync(AdminVerifyResetEmailRequest request, string ipAddress, CancellationToken ct = default);
    Task<AuthStepResult> DirectResetPasswordLocalAsync(AdminDirectResetPasswordRequest request, string ipAddress, CancellationToken ct = default);
}

public interface IEmailQueueService
{
    Task EnqueueAsync(string recipientEmail, string subject, string bodyText, string jobType, CancellationToken ct = default, bool isHtml = false);
}

public interface IDashboardService
{
    Task<DashboardStatsResponse> GetDashboardAsync(CancellationToken ct = default);
}

public interface IShowroomService
{
    Task<object> GetHomeDataAsync(CancellationToken ct = default);
    Task<PagedResponse<SurfaceApplicationResponse>> GetPagedSurfacesAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default);
    Task<SurfaceDetailResponse> GetSurfaceBySlugAsync(string slug, int pageNumber = 1, int pageSize = 10, CancellationToken ct = default);
    Task<SurfaceApplicationResponse> CreateSurfaceAsync(CreateSurfaceRequest request, CancellationToken ct = default);
    Task<SurfaceApplicationResponse> UpdateSurfaceAsync(int id, UpdateSurfaceRequest request, CancellationToken ct = default);
    Task DeleteSurfaceAsync(int id, CancellationToken ct = default);
    Task<UnifiedSearchResponse> UnifiedSearchAsync(string? query, CancellationToken ct = default);
    Task<PagedResponse<TileFeature>> GetPagedFeaturesAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default);
    Task<TileFeature> CreateFeatureAsync(TileFeature feature, CancellationToken ct = default);
    Task<TileFeature> UpdateFeatureAsync(int id, TileFeature input, CancellationToken ct = default);
    Task DeleteFeatureAsync(int id, CancellationToken ct = default);
    Task<PagedResponse<AchievementStat>> GetPagedAchievementsAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default);
    Task<AchievementStat> CreateAchievementAsync(AchievementStat stat, CancellationToken ct = default);
    Task<AchievementStat> UpdateAchievementAsync(int id, AchievementStat input, CancellationToken ct = default);
    Task DeleteAchievementAsync(int id, CancellationToken ct = default);
    Task<PagedResponse<HeroBanner>> GetPagedBannersAsync(PaginationRequest request, bool? isActive = null, CancellationToken ct = default);
    Task<HeroBanner> CreateBannerAsync(HeroBanner banner, CancellationToken ct = default);
    Task<HeroBanner> UpdateBannerAsync(int id, HeroBanner input, CancellationToken ct = default);
    Task DeleteBannerAsync(int id, CancellationToken ct = default);
    Task<PagedResponse<SiteContentBlock>> GetPagedContentBlocksAsync(PaginationRequest request, CancellationToken ct = default);
    Task<SiteContentBlock> GetContentBlockByKeyAsync(string key, CancellationToken ct = default);
    Task<SiteContentBlock> UpsertContentBlockAsync(string key, SiteContentBlock input, CancellationToken ct = default);
    Task<PagedResponse<AdminAuthAuditLog>> GetPagedAuditLogsAsync(PaginationRequest request, CancellationToken ct = default);
    Task<PagedResponse<EmailOutboxRecord>> GetPagedEmailOutboxAsync(PaginationRequest request, CancellationToken ct = default);
}
