using DivyaTraders.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DivyaTraders.Infrastructure.Persistence.Configurations;

public class BusinessDivisionConfiguration : IEntityTypeConfiguration<BusinessDivision>
{
    public void Configure(EntityTypeBuilder<BusinessDivision> builder)
    {
        builder.HasIndex(d => d.Slug).IsUnique();
        builder.HasMany(d => d.Categories)
            .WithOne(c => c.BusinessDivision)
            .HasForeignKey(c => c.BusinessDivisionId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> builder)
    {
        builder.HasIndex(c => c.Slug).IsUnique();
        builder.HasMany(c => c.Products)
            .WithOne(p => p.Category)
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.HasIndex(p => p.Slug).IsUnique();
        builder.HasIndex(p => p.ProductCode).IsUnique();
        builder.HasQueryFilter(p => !p.IsDeleted);
    }
}

public class PacardServiceConfiguration : IEntityTypeConfiguration<PacardService>
{
    public void Configure(EntityTypeBuilder<PacardService> builder)
    {
        builder.HasIndex(s => s.Slug).IsUnique();
        builder.HasIndex(s => s.ServiceCode).IsUnique();
    }
}

public class SurfaceApplicationConfiguration : IEntityTypeConfiguration<SurfaceApplication>
{
    public void Configure(EntityTypeBuilder<SurfaceApplication> builder)
    {
        builder.HasIndex(s => s.Slug).IsUnique();
    }
}

public class SiteContentBlockConfiguration : IEntityTypeConfiguration<SiteContentBlock>
{
    public void Configure(EntityTypeBuilder<SiteContentBlock> builder)
    {
        builder.HasIndex(s => s.ContentKey).IsUnique();
    }
}

public class AdminUserConfiguration : IEntityTypeConfiguration<AdminUser>
{
    public void Configure(EntityTypeBuilder<AdminUser> builder)
    {
        builder.HasIndex(u => u.Email).IsUnique();
    }
}

public class AdminOtpChallengeConfiguration : IEntityTypeConfiguration<AdminOtpChallenge>
{
    public void Configure(EntityTypeBuilder<AdminOtpChallenge> builder)
    {
        builder.HasIndex(c => c.ChallengeToken).IsUnique();
    }
}
