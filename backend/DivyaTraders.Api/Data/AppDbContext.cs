using DivyaTraders.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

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

        modelBuilder.Entity<Category>(e =>
        {
            e.HasIndex(c => c.Slug).IsUnique();
            e.HasMany(c => c.Products)
                .WithOne(p => p.Category)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Product>(e =>
        {
            e.HasIndex(p => p.Slug).IsUnique();
            e.HasIndex(p => p.ProductCode).IsUnique();
            e.HasQueryFilter(p => !p.IsDeleted);
        });

        modelBuilder.Entity<PacardService>(e =>
        {
            e.HasIndex(s => s.Slug).IsUnique();
            e.HasIndex(s => s.ServiceCode).IsUnique();
        });

        modelBuilder.Entity<SurfaceApplication>(e =>
        {
            e.HasIndex(s => s.Slug).IsUnique();
        });

        modelBuilder.Entity<SiteContentBlock>(e =>
        {
            e.HasIndex(s => s.ContentKey).IsUnique();
        });

        modelBuilder.Entity<AdminUser>(e =>
        {
            e.HasIndex(u => u.Email).IsUnique();
        });

        modelBuilder.Entity<AdminOtpChallenge>(e =>
        {
            e.HasIndex(c => c.ChallengeToken).IsUnique();
        });
    }
}
