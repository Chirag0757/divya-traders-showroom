using DivyaTraders.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Context;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<BusinessDivision> BusinessDivisions => Set<BusinessDivision>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<PacardService> PacardServices => Set<PacardService>();
    public DbSet<SurfaceApplication> SurfaceApplications => Set<SurfaceApplication>();
    public DbSet<HeroBanner> HeroBanners => Set<HeroBanner>();
    public DbSet<AchievementStat> AchievementStats => Set<AchievementStat>();
    public DbSet<TileFeature> TileFeatures => Set<TileFeature>();
    public DbSet<SiteContentBlock> SiteContentBlocks => Set<SiteContentBlock>();
    public DbSet<CatalogDocument> CatalogDocuments => Set<CatalogDocument>();
    public DbSet<ProductInquiry> ProductInquiries => Set<ProductInquiry>();
    public DbSet<ContactRequest> ContactRequests => Set<ContactRequest>();
    public DbSet<AdminUser> AdminUsers => Set<AdminUser>();
    public DbSet<AdminOtpChallenge> AdminOtpChallenges => Set<AdminOtpChallenge>();
    public DbSet<AdminAuthAuditLog> AdminAuthAuditLogs => Set<AdminAuthAuditLog>();
    public DbSet<EmailOutboxRecord> EmailOutboxRecords => Set<EmailOutboxRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);
    }
}
