using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using DivyaTraders.Api.Data;
using DivyaTraders.Api.DTOs;
using DivyaTraders.Api.Models;
using DivyaTraders.Api.Services;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace DivyaTraders.Tests;

public class ShowroomTestFactory : WebApplicationFactory<Program>, IDisposable
{
    private readonly SqliteConnection _connection;

    public ShowroomTestFactory()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            var descriptor = services.SingleOrDefault(d => d.ServiceType == typeof(DbContextOptions<AppDbContext>));
            if (descriptor != null) services.Remove(descriptor);

            services.AddDbContext<AppDbContext>(options =>
                options.UseSqlite(_connection));
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        _connection.Dispose();
    }
}

public class ShowroomApiTests : IClassFixture<ShowroomTestFactory>
{
    private readonly ShowroomTestFactory _factory;
    private readonly HttpClient _client;
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    public ShowroomApiTests(ShowroomTestFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task HomeAndCollections_ReturnSeededActiveData()
    {
        var resp = await _client.GetAsync("/api/showroom/home");
        resp.EnsureSuccessStatusCode();
        var json = await resp.Content.ReadFromJsonAsync<JsonElement>();

        Assert.True(json.GetProperty("banners").GetArrayLength() >= 3);
        Assert.True(json.GetProperty("featuredCategories").GetArrayLength() == 6);
        Assert.True(json.GetProperty("surfaces").GetArrayLength() == 4);
    }

    [Fact]
    public async Task UnifiedSearch_ReturnsLabeledProductsAndPacardServices()
    {
        var resp = await _client.GetAsync("/api/search?q=Calacatta");
        resp.EnsureSuccessStatusCode();
        var data = await resp.Content.ReadFromJsonAsync<JsonElement>();
        var results = data.GetProperty("results").EnumerateArray().ToList();
        Assert.Contains(results, r => r.GetProperty("itemType").GetString() == "Product");

        var pacardResp = await _client.GetAsync("/api/search?q=PACARD");
        pacardResp.EnsureSuccessStatusCode();
        var pacardData = await pacardResp.Content.ReadFromJsonAsync<JsonElement>();
        var pacardResults = pacardData.GetProperty("results").EnumerateArray().ToList();
        Assert.Contains(pacardResults, r => r.GetProperty("itemType").GetString() == "PACARD Service");
    }

    [Fact]
    public async Task CatalogDownload_ReturnsValidPdfBytes()
    {
        var resp = await _client.GetAsync("/api/catalogs/1/download");
        resp.EnsureSuccessStatusCode();
        Assert.Equal("application/pdf", resp.Content.Headers.ContentType?.MediaType);
        var bytes = await resp.Content.ReadAsByteArrayAsync();
        Assert.StartsWith("%PDF-1.4", System.Text.Encoding.ASCII.GetString(bytes[..8]));
        var pdfText = System.Text.Encoding.ASCII.GetString(bytes);
        Assert.Contains("/Subtype /Image", pdfText);
        Assert.Contains("/Filter /DCTDecode", pdfText);
    }

    [Fact]
    public async Task Inquiries_SaveToDatabaseAndEnqueueEmail()
    {
        var products = await _client.GetFromJsonAsync<List<ProductDto>>("/api/products");
        Assert.NotNull(products);
        var first = products!.First();

        var inqResp = await _client.PostAsJsonAsync("/api/inquiries/product", new ProductInquiryCreateRequest(
            first.Id,
            "Request a Sample",
            "Test Architect",
            "architect@example.com",
            "+91 98000 00001",
            "Studio Test",
            "Residential",
            "1200 sq.ft",
            "Testing inquiry submission and outbox queue."
        ));

        Assert.Equal(HttpStatusCode.Created, inqResp.StatusCode);

        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        Assert.True(await db.ProductInquiries.AnyAsync(i => i.CustomerEmail == "architect@example.com"));
        Assert.True(await db.EmailOutboxRecords.AnyAsync(e => e.JobType == "ProductInquiry"));
    }

    [Fact]
    public async Task Admin2Fa_EnforcesOtpAndSingleUse_AndProtectsCategoryWithProducts()
    {
        // 1. Password login must return OTP challenge, NOT a JWT
        var loginResp = await _client.PostAsJsonAsync("/api/admin/auth/login",
            new AdminLoginRequest("admin@divyatraders.com", "DivyaAdmin@2026!"));
        loginResp.EnsureSuccessStatusCode();
        var challenge = await loginResp.Content.ReadFromJsonAsync<AdminLoginChallengeResponse>(JsonOpts);
        Assert.NotNull(challenge);
        Assert.True(challenge!.RequiresOtp);

        // 2. Unauthenticated admin access must be blocked
        var unauth = await _client.GetAsync("/api/admin/dashboard");
        Assert.Equal(HttpStatusCode.Unauthorized, unauth.StatusCode);

        // 3. Wrong OTP must fail
        var badOtpResp = await _client.PostAsJsonAsync("/api/admin/auth/verify-otp",
            new AdminVerifyOtpRequest(challenge.ChallengeToken, "000000"));
        Assert.Equal(HttpStatusCode.Unauthorized, badOtpResp.StatusCode);

        // 4. Retrieve issued OTP from email outbox for verification test
        string issuedOtp;
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var otpMail = await db.EmailOutboxRecords
                .Where(e => e.JobType == "AdminOtp")
                .OrderByDescending(e => e.Id)
                .FirstAsync();
            var line = otpMail.BodyText.Split('\n').First(l => l.Contains("verification code is:"));
            issuedOtp = line.Split(':').Last().Trim();
        }

        // 5. Verify valid OTP -> receives JWT
        var verifyResp = await _client.PostAsJsonAsync("/api/admin/auth/verify-otp",
            new AdminVerifyOtpRequest(challenge.ChallengeToken, issuedOtp));
        verifyResp.EnsureSuccessStatusCode();
        var auth = await verifyResp.Content.ReadFromJsonAsync<AdminAuthSuccessResponse>(JsonOpts);
        Assert.NotNull(auth);
        Assert.False(string.IsNullOrWhiteSpace(auth!.Token));

        // 6. Reusing same OTP challenge must fail (single use)
        var reuseResp = await _client.PostAsJsonAsync("/api/admin/auth/verify-otp",
            new AdminVerifyOtpRequest(challenge.ChallengeToken, issuedOtp));
        Assert.Equal(HttpStatusCode.BadRequest, reuseResp.StatusCode);

        // 7. Authenticated admin cannot delete category with existing products (409 Conflict)
        using var authedClient = _factory.CreateClient();
        authedClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.Token);

        var cats = await authedClient.GetFromJsonAsync<List<CategoryDto>>("/api/admin/categories");
        var catWithProducts = cats!.First(c => c.ProductCount > 0);
        var deleteResp = await authedClient.DeleteAsync($"/api/admin/categories/{catWithProducts.Id}");
        Assert.Equal(HttpStatusCode.Conflict, deleteResp.StatusCode);

        // 8. Empty category can be created and deleted cleanly
        var createCatResp = await authedClient.PostAsJsonAsync("/api/admin/categories",
            new CategoryUpsertRequest("Temp Category", null, "Temporary", "/images/tiles/concrete-greige.jpg", true, false, 99));
        createCatResp.EnsureSuccessStatusCode();
        var createdCat = await createCatResp.Content.ReadFromJsonAsync<CategoryDto>(JsonOpts);
        var deleteEmptyResp = await authedClient.DeleteAsync($"/api/admin/categories/{createdCat!.Id}");
        deleteEmptyResp.EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task DirectAdminLogin_AuthenticatesWithValidCredentialsAndBlocksInvalid()
    {
        var badResp = await _client.PostAsJsonAsync("/api/admin/auth/direct-login",
            new AdminDirectLoginRequest("admin@divyatraders.com", "WrongPassword123!"));
        Assert.Equal(HttpStatusCode.Unauthorized, badResp.StatusCode);

        var okResp = await _client.PostAsJsonAsync("/api/admin/auth/direct-login",
            new AdminDirectLoginRequest("admin@divyatraders.com", "DivyaAdmin@2026!"));
        okResp.EnsureSuccessStatusCode();
        var auth = await okResp.Content.ReadFromJsonAsync<AdminAuthSuccessResponse>(JsonOpts);
        Assert.NotNull(auth);
        Assert.False(string.IsNullOrWhiteSpace(auth!.Token));

        using var authedClient = _factory.CreateClient();
        authedClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", auth.Token);
        var dashResp = await authedClient.GetAsync("/api/admin/dashboard");
        dashResp.EnsureSuccessStatusCode();

        var categories = await _client.GetFromJsonAsync<List<CategoryDto>>("/api/categories");
        Assert.NotNull(categories);
        foreach (var cat in categories!)
        {
            Assert.True(cat.ProductCount >= 50, $"Category {cat.Slug} has {cat.ProductCount} products, expected >= 50.");
        }
    }
}
