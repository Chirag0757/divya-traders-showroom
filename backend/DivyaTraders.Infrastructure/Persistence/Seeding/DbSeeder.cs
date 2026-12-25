using System.Text.Json;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Seeding;

public static class DbSeeder
{
    public static async Task SeedAsync(DivyaTraders.Infrastructure.Persistence.Context.ApplicationDbContext db)
    {
        if (db.Database.IsSqlServer())
        {
            await db.Database.MigrateAsync();
        }
        else
        {
            await db.Database.EnsureCreatedAsync();
        }

        if (!await db.AdminUsers.AnyAsync())
        {
            var (hash, salt) = SecurityHashing.HashPassword("DivyaAdmin@2026!");
            db.AdminUsers.Add(new AdminUser
            {
                Email = "admin@divyatraders.com",
                FullName = "Divya Traders Showroom Director",
                PasswordHash = hash,
                PasswordSalt = salt,
                Role = "ShowroomAdmin",
                IsActive = true
            });
            await db.SaveChangesAsync();
        }

        if (!await db.HeroBanners.AnyAsync())
        {
            db.HeroBanners.AddRange(
                new HeroBanner
                {
                    Title = "Architectural Porcelain, Sculpted for Living",
                    Subtitle = "DIVYA TRADERS SIGNATURE SHOWROOM",
                    Description = "Discover precision-rectified marble, timber, and natural stone surfaces engineered for enduring residential and commercial spaces.",
                    ImageUrl = "/images/hero-marble-living.jpg",
                    PrimaryCtaText = "Explore Collections",
                    PrimaryCtaLink = "/collections",
                    SecondaryCtaText = "Discover More",
                    SecondaryCtaLink = "/about",
                    DisplayOrder = 1,
                    IsActive = true
                },
                new HeroBanner
                {
                    Title = "All-Weather Stone Slabs for Terraces & Courtyards",
                    Subtitle = "OUTDOOR & R11 ANTI-SLIP SERIES",
                    Description = "20mm frost-resistant structural porcelain pavers engineered to unite pool decks, balconies, and landscaped gardens.",
                    ImageUrl = "/images/hero-terrace-stone.jpg",
                    PrimaryCtaText = "Explore Collections",
                    PrimaryCtaLink = "/surfaces/terrace",
                    SecondaryCtaText = "Discover More",
                    SecondaryCtaLink = "/features",
                    DisplayOrder = 2,
                    IsActive = true
                },
                new HeroBanner
                {
                    Title = "Warm European Timber Grain, Zero Maintenance",
                    Subtitle = "WOOD-LOOK PORCELAIN PLANKS",
                    Description = "High-definition digital wood textures delivering authentic organic warmth with waterproof, scratch-proof porcelain performance.",
                    ImageUrl = "/images/hero-wood-kitchen.jpg",
                    PrimaryCtaText = "Explore Collections",
                    PrimaryCtaLink = "/collections/wood-look-tiles",
                    SecondaryCtaText = "Discover More",
                    SecondaryCtaLink = "/resources/catalog",
                    DisplayOrder = 3,
                    IsActive = true
                }
            );
        }

        if (!await db.AchievementStats.AnyAsync())
        {
            db.AchievementStats.AddRange(
                new AchievementStat { Label = "Years of Industry Heritage", NumericValue = 24, Suffix = "+", Description = "Trusted architectural surface curation and partner supply.", IconName = "award", DisplayOrder = 1, IsActive = true },
                new AchievementStat { Label = "Curated Tile Designs", NumericValue = 480, Suffix = "+", Description = "Exclusive marble, stone, wood, and sculptural formats.", IconName = "layers", DisplayOrder = 2, IsActive = true },
                new AchievementStat { Label = "Completed Projects", NumericValue = 1850, Suffix = "+", Description = "Luxury residences, hospitality suites, and retail flagship floors.", IconName = "building", DisplayOrder = 3, IsActive = true },
                new AchievementStat { Label = "Happy Homeowners & Architects", NumericValue = 14, Suffix = "K+", Description = "Backed by batch-verified lot traceability and quality checks.", IconName = "users", DisplayOrder = 4, IsActive = true },
                new AchievementStat { Label = "Annual Supply Capacity", NumericValue = 18, Suffix = "M sq.ft", Description = "Precision kiln-fired capacity ready for commercial timelines.", IconName = "factory", DisplayOrder = 5, IsActive = true }
            );
        }

        if (!await db.TileFeatures.AnyAsync())
        {
            db.TileFeatures.AddRange(
                new TileFeature { Title = "Water Resistant", Description = "Dense vitrified porcelain body with under 0.5% water absorption protects wet areas, kitchens, and facades from moisture ingress.", TechnicalNote = "ISO 10545-3 <= 0.5% Absorption", IconName = "droplets", DisplayOrder = 1, IsActive = true },
                new TileFeature { Title = "Highly Durable", Description = "High-pressure compaction and 1,220°C kiln firing deliver structural strength suitable for high-traffic lobbies and commercial zones.", TechnicalNote = "PEI Class IV–V Wear Rating", IconName = "shield", DisplayOrder = 2, IsActive = true },
                new TileFeature { Title = "Scratch Resistant", Description = "Mineral-reinforced glazed and full-body surfaces resist daily abrasion from furniture, footwear, and heavy residential use.", TechnicalNote = "Mohs Hardness 7+", IconName = "sparkles", DisplayOrder = 3, IsActive = true },
                new TileFeature { Title = "Anti-Slip Surface", Description = "Micro-textured R10 and R11 finishes provide reliable underfoot traction for bathrooms, pool surrounds, and outdoor terraces.", TechnicalNote = "DIN 51130 R10 / R11 Rated", IconName = "footprints", DisplayOrder = 4, IsActive = true },
                new TileFeature { Title = "Easy to Install", Description = "Laser-rectified edges ensure uniform 2mm grout joints, consistent caliber sizing, and faster, cleaner installation on site.", TechnicalNote = "Precision Rectified +/- 0.2mm", IconName = "wrench", DisplayOrder = 5, IsActive = true },
                new TileFeature { Title = "Premium Finishes", Description = "Available across Mirror Gloss, Satin Silk, Natural Honed, Sugar Matte, and 3D Sculpted relief surfaces.", TechnicalNote = "Multi-Pass HD Digital Glaze", IconName = "gem", DisplayOrder = 6, IsActive = true }
            );
        }

        if (!await db.SurfaceApplications.AnyAsync())
        {
            db.SurfaceApplications.AddRange(
                new SurfaceApplication
                {
                    Name = "Floor",
                    Slug = "floor",
                    Tagline = "Seamless continuity for grand living rooms, foyers, and commercial halls.",
                    Description = "Our architectural floor tiles combine rectified large-format geometry with superior load-bearing density. Engineered for zero warping, minimal grout lines, and effortless daily maintenance across homes, corporate lobbies, and retail showrooms.",
                    ImageUrl = "/images/surface-floor-lobby.jpg",
                    RecommendedSpecsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "PEI IV–V Abrasion Rating", "Rectified Edge (2mm Joint)", "9.5mm–10.5mm Structural Body", "Stain & Chemical Resistant" }),
                    Scene360Id = "living-room",
                    IsActive = true,
                    DisplayOrder = 1
                },
                new SurfaceApplication
                {
                    Name = "Wall",
                    Slug = "wall",
                    Tagline = "Tactile elevation for spa bathrooms, kitchen backsplashes, and feature walls.",
                    Description = "Transform vertical planes with book-matched marble slabs, fluted 3D architectural ceramics, and glazed digital accents. Lightweight precision-cut profiles adhere cleanly while resisting steam, splashes, and kitchen heat.",
                    ImageUrl = "/images/surface-wall-bath.jpg",
                    RecommendedSpecsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Low-Porosity Glaze", "3D Fluted & Satin Finishes", "Zero VOC & Fireproof", "Effortless Steam Resistance" }),
                    Scene360Id = "bathroom",
                    IsActive = true,
                    DisplayOrder = 2
                },
                new SurfaceApplication
                {
                    Name = "Garden",
                    Slug = "garden",
                    Tagline = "Weatherproof natural stone character for pathways, gazebos, and courtyards.",
                    Description = "Designed to harmonize with greenery and natural sunlight, Divya Traders garden pavers withstand frost cycles, UV exposure, and heavy landscaping loads without fading, moss penetration, or surface delamination.",
                    ImageUrl = "/images/surface-garden-patio.jpg",
                    RecommendedSpecsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "20mm Heavy-Duty Paver Option", "Frost & Thermal Shock Proof", "R11 Wet-Grip Texture", "UV Color-Fast Pigments" }),
                    Scene360Id = "garden",
                    IsActive = true,
                    DisplayOrder = 3
                },
                new SurfaceApplication
                {
                    Name = "Terrace",
                    Slug = "terrace",
                    Tagline = "High-traction architectural slabs for rooftops, balconies, and pool decks.",
                    Description = "Bridge indoor elegance with open-sky living. Our terrace collection offers elevated slip resistance, rapid drainage compatibility on pedestal or mortar beds, and cool-touch natural mineral palettes built for year-round exposure.",
                    ImageUrl = "/images/hero-terrace-stone.jpg",
                    RecommendedSpecsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "DIN 51130 R11 Anti-Slip", "Pedestal & Adhesive Compatible", "Salt & Chlorine Resistant", "High Breaking Strength > 3,500 N" }),
                    Scene360Id = "terrace",
                    IsActive = true,
                    DisplayOrder = 4
                }
            );
        }

        await db.SaveChangesAsync();

        if (!await db.Categories.AnyAsync())
        {
            var categories = new List<Category>
            {
                new() { Name = "Marble-Look Tiles", Slug = "marble-look-tiles", Description = "Luminous Italian-inspired Calacatta, Statuario, and Nero Marquina porcelain slabs with crystalline veining.", ImageUrl = "/images/tiles/marble-calacatta.jpg", IsActive = true, IsFeatured = true, DisplayOrder = 1 },
                new() { Name = "Wood-Look Tiles", Slug = "wood-look-tiles", Description = "Warm European oak and smoked timber plank porcelains uniting organic grain beauty with waterproof resilience.", ImageUrl = "/images/tiles/wood-oak-honey.jpg", IsActive = true, IsFeatured = true, DisplayOrder = 2 },
                new() { Name = "Stone-Look Tiles", Slug = "stone-look-tiles", Description = "Honed basalt, slate, and architectural limestone textures crafted for serene indoor-outdoor continuity.", ImageUrl = "/images/tiles/stone-basalt-charcoal.jpg", IsActive = true, IsFeatured = true, DisplayOrder = 3 },
                new() { Name = "Concrete-Look Tiles", Slug = "concrete-look-tiles", Description = "Minimalist micro-cement and troweled industrial porcelain surfaces tailored for contemporary interiors.", ImageUrl = "/images/tiles/concrete-greige.jpg", IsActive = true, IsFeatured = true, DisplayOrder = 4 },
                new() { Name = "3D Design Tiles", Slug = "3d-design-tiles", Description = "Sculptural fluted and geometric relief wall tiles engineered to cast dramatic architectural light and shadow.", ImageUrl = "/images/tiles/fluted-3d-sand.jpg", IsActive = true, IsFeatured = true, DisplayOrder = 5 },
                new() { Name = "Digital Printed Tiles", Slug = "digital-printed-tiles", Description = "High-definition Venetian terrazzo and artistic mineral composites printed with multi-layer glaze depth.", ImageUrl = "/images/tiles/terrazzo-venetian.jpg", IsActive = true, IsFeatured = true, DisplayOrder = 6 }
            };
            db.Categories.AddRange(categories);
            await db.SaveChangesAsync();
        }

        if (!await db.Products.AnyAsync())
        {
            var cats = await db.Categories.ToDictionaryAsync(c => c.Slug, c => c.Id);

            var products = new List<Product>
            {
                new()
                {
                    CategoryId = cats["marble-look-tiles"],
                    Name = "Calacatta Aurelia Gold",
                    Slug = "calacatta-aurelia-gold",
                    ProductCode = "DT-MB-101",
                    ShortDescription = "Large-format luminous white porcelain slab traced with warm antique gold and soft dove-grey veining.",
                    Description = "Calacatta Aurelia Gold captures the grandeur of quarried Tuscan marble on an ultra-dense rectified porcelain body. Ideal for signature living rooms, hotel lobbies, and spa feature walls where seamless visual flow and stain resistance are paramount.",
                    PrimaryImageUrl = "/images/tiles/marble-calacatta.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/tiles/marble-calacatta.jpg", "/images/hero-marble-living.jpg", "/images/surface-wall-bath.jpg" }),
                    Dimensions = "1200 × 2400 mm / 800 × 1600 mm",
                    Thickness = "9.5 mm",
                    CartonCoverage = "2.56 sq.m / 2 slabs (Lot Verified)",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Ivory White", "Antique Gold Vein", "Dove Grey" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "High Gloss Polished", "Silk Satin Matte" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "Full-Vitrified Glazed Porcelain",
                        ["Water Absorption"] = "< 0.1% (ISO 10545-3)",
                        ["Abrasion Resistance"] = "PEI Class IV",
                        ["Slip Resistance"] = "R9 (Matte) / Dry Polished",
                        ["Edge Profile"] = "Laser Rectified 90°",
                        ["Chemical & Stain"] = "Class A / Class 5 Resistant"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Book-match A/B faces available", "Zero sealing required", "Frost & thermal shock resistant", "Compatible with radiant floor heating" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Floor", "Wall" }),
                    Show360View = true,
                    DefaultScene360 = "living-room",
                    IsActive = true,
                    IsFeatured = true
                },
                new()
                {
                    CategoryId = cats["marble-look-tiles"],
                    Name = "Nero Marquina Imperiale",
                    Slug = "nero-marquina-imperiale",
                    ProductCode = "DT-MB-104",
                    ShortDescription = "Deep obsidian marble porcelain accented with crisp alabaster lightning veins and subtle amber mineral streaks.",
                    Description = "Designed for dramatic architectural contrast, Nero Marquina Imperiale pairs deep midnight saturation with diamond-honed clarity. Popular for boutique hospitality foyers, executive powder rooms, and sculptural fireplace surrounds.",
                    PrimaryImageUrl = "/images/tiles/marble-nero-marquina.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/tiles/marble-nero-marquina.jpg", "/images/surface-floor-lobby.jpg" }),
                    Dimensions = "800 × 1600 mm / 600 × 1200 mm",
                    Thickness = "9.5 mm",
                    CartonCoverage = "1.44 sq.m / 2 slabs",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Obsidian Black", "Alabaster White", "Warm Gold Trace" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Mirror Gloss", "Velvet Honed" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "Color-Body Vitrified Porcelain",
                        ["Water Absorption"] = "< 0.2% (ISO 10545-3)",
                        ["Abrasion Resistance"] = "PEI Class IV",
                        ["Slip Resistance"] = "R10 (Honed Finish)",
                        ["Edge Profile"] = "Rectified Monocaliber",
                        ["Breaking Strength"] = "> 2,100 N"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "12 non-repeating digital faces", "Scratch-shield top glaze", "Acid & household cleaner safe" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Floor", "Wall" }),
                    Show360View = true,
                    DefaultScene360 = "living-room",
                    IsActive = true,
                    IsFeatured = true
                },
                new()
                {
                    CategoryId = cats["wood-look-tiles"],
                    Name = "Nordic Honey Oak Plank",
                    Slug = "nordic-honey-oak-plank",
                    ProductCode = "DT-WD-201",
                    ShortDescription = "Elongated porcelain timber planks replicating brushed European white oak with warm golden undertones.",
                    Description = "Nordic Honey Oak Plank brings tactile organic serenity to kitchens, bedrooms, and open-plan dining spaces—eliminating warping, termite risk, and periodic sanding required by natural hardwood.",
                    PrimaryImageUrl = "/images/tiles/wood-oak-honey.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/tiles/wood-oak-honey.jpg", "/images/hero-wood-kitchen.jpg" }),
                    Dimensions = "200 × 1200 mm",
                    Thickness = "9.0 mm",
                    CartonCoverage = "1.20 sq.m / 5 planks",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Honey Oak", "Amber Chestnut", "Warm Sand" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Natural Wire-Brushed Matte", "R10 Grip" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "High-Density Porcelain Plank",
                        ["Water Absorption"] = "< 0.3%",
                        ["Abrasion Resistance"] = "PEI Class IV",
                        ["Slip Resistance"] = "DIN 51130 R10",
                        ["Edge Profile"] = "Rectified Plank",
                        ["Moisture Tolerance"] = "100% Waterproof"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Micro-embossed wood grain synchronized with HD print", "Safe for wet kitchens and bathrooms", "Zero VOC & fade-proof" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Floor", "Wall", "Terrace" }),
                    Show360View = true,
                    DefaultScene360 = "kitchen",
                    IsActive = true,
                    IsFeatured = true
                },
                new()
                {
                    CategoryId = cats["wood-look-tiles"],
                    Name = "Alpine Driftwood Ash",
                    Slug = "alpine-driftwood-ash",
                    ProductCode = "DT-WD-208",
                    ShortDescription = "Weathered plank porcelain with refined linear grain suited for serene bedrooms and sheltered balconies.",
                    Description = "Crafted with multi-tone mineral inks, Alpine Driftwood Ash offers understated Scandinavian character across both interior lounges and covered patio extensions.",
                    PrimaryImageUrl = "/images/hero-wood-kitchen.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/hero-wood-kitchen.jpg", "/images/tiles/wood-oak-honey.jpg" }),
                    Dimensions = "200 × 1200 mm / 150 × 900 mm",
                    Thickness = "9.0 mm",
                    CartonCoverage = "1.20 sq.m / 5 planks",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Driftwood Honey", "Natural Birch" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Satin Timber Matte" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "Vitrified Porcelain",
                        ["Water Absorption"] = "< 0.3%",
                        ["Abrasion Resistance"] = "PEI Class IV",
                        ["Slip Resistance"] = "R10",
                        ["Fire Rating"] = "Class A1 Non-Combustible"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Supports herringbone & staggered 1/3 bond", "Stain and pet-claw resistant" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Floor", "Terrace" }),
                    Show360View = true,
                    DefaultScene360 = "bedroom",
                    IsActive = true,
                    IsFeatured = false
                },
                new()
                {
                    CategoryId = cats["stone-look-tiles"],
                    Name = "Valser Basalt Charcoal",
                    Slug = "valser-basalt-charcoal",
                    ProductCode = "DT-ST-301",
                    ShortDescription = "Volcanic charcoal slate-basalt porcelain engineered for high-traction terraces, pool decks, and architectural plinths.",
                    Description = "Inspired by alpine quartzite and dense volcanic basalt, Valser Basalt Charcoal delivers commanding mineral texture with DIN R11 anti-slip confidence for wet gardens, rooftop lounges, and contemporary commercial entrances.",
                    PrimaryImageUrl = "/images/tiles/stone-basalt-charcoal.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/tiles/stone-basalt-charcoal.jpg", "/images/hero-terrace-stone.jpg", "/images/surface-garden-patio.jpg" }),
                    Dimensions = "600 × 1200 mm / 600 × 600 mm",
                    Thickness = "10.0 mm / 20.0 mm Paver",
                    CartonCoverage = "1.44 sq.m / 2 slabs",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Charcoal Slate", "Graphite Basalt" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "R11 Bush-Hammered Grip", "Natural Cleft Matte" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "Full-Body Technical Porcelain",
                        ["Water Absorption"] = "< 0.1%",
                        ["Abrasion Resistance"] = "PEI Class V",
                        ["Slip Resistance"] = "DIN 51130 R11 / Class C Barefoot",
                        ["Frost Resistance"] = "ISO 10545-12 Certified",
                        ["Breaking Strength"] = "> 3,800 N (20mm Paver)"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Pedestal, gravel, and mortar installation ready", "Saltwater & pool chlorine resistant", "Zero efflorescence or moss staining" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Garden", "Terrace", "Floor" }),
                    Show360View = true,
                    DefaultScene360 = "terrace",
                    IsActive = true,
                    IsFeatured = true
                },
                new()
                {
                    CategoryId = cats["stone-look-tiles"],
                    Name = "Courtyard Travertine Paver",
                    Slug = "courtyard-travertine-paver",
                    ProductCode = "DT-ST-306",
                    ShortDescription = "Textured architectural limestone-look outdoor paver tailored for landscaped walkways and garden patios.",
                    Description = "Built to elevate exterior landscapes, Courtyard Travertine Paver blends warm mineral variation with heavy-duty frost and UV resistance.",
                    PrimaryImageUrl = "/images/surface-garden-patio.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/surface-garden-patio.jpg", "/images/tiles/stone-basalt-charcoal.jpg" }),
                    Dimensions = "600 × 900 mm / 600 × 600 mm",
                    Thickness = "20.0 mm",
                    CartonCoverage = "1.08 sq.m / 2 pavers",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Limestone Mist", "Warm Pewter" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Structured Outdoor R11" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "20mm Monolithic Porcelain",
                        ["Water Absorption"] = "< 0.1%",
                        ["Slip Resistance"] = "R11 A+B+C",
                        ["Load Rating"] = "High Static & Pedestrian Load"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Dry-lay over grass, sand, or pedestals", "Removable and reusable outdoor system" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Garden", "Terrace" }),
                    Show360View = true,
                    DefaultScene360 = "garden",
                    IsActive = true,
                    IsFeatured = false
                },
                new()
                {
                    CategoryId = cats["concrete-look-tiles"],
                    Name = "Atelier Microcement Greige",
                    Slug = "atelier-microcement-greige",
                    ProductCode = "DT-CN-401",
                    ShortDescription = "Softly troweled architectural greige concrete porcelain offering calm, gallery-grade floor and wall continuity.",
                    Description = "Atelier Microcement Greige translates hand-troweled resin cement into a zero-maintenance rectified slab. Ideal for minimalist residences, design studios, and flagship retail interiors.",
                    PrimaryImageUrl = "/images/tiles/concrete-greige.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/tiles/concrete-greige.jpg", "/images/hero-marble-living.jpg" }),
                    Dimensions = "800 × 800 mm / 600 × 1200 mm",
                    Thickness = "9.5 mm",
                    CartonCoverage = "1.92 sq.m / 3 tiles",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Architectural Greige", "Warm Taupe", "Soft Fog" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Soft Matte R10", "Lappato Semi-Polished" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "Rectified Porcelain",
                        ["Water Absorption"] = "< 0.2%",
                        ["Abrasion Resistance"] = "PEI Class V",
                        ["Slip Resistance"] = "R10",
                        ["Shade Variation"] = "V2 Slight Variation"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Ultra-fine 1.5mm minimal grout visual", "Heavy commercial traffic rated", "Anti-stain matte protection" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Floor", "Wall", "Terrace" }),
                    Show360View = true,
                    DefaultScene360 = "living-room",
                    IsActive = true,
                    IsFeatured = true
                },
                new()
                {
                    CategoryId = cats["concrete-look-tiles"],
                    Name = "Monolith Urban Slate",
                    Slug = "monolith-urban-slate",
                    ProductCode = "DT-CN-405",
                    ShortDescription = "Industrial architectural cement tile with subtle aggregate depth for contemporary lofts and commercial studios.",
                    Description = "Engineered for bold modern spaces, Monolith Urban Slate pairs cool mineral neutrality with extreme scratch and impact endurance.",
                    PrimaryImageUrl = "/images/surface-floor-lobby.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/surface-floor-lobby.jpg", "/images/tiles/concrete-greige.jpg" }),
                    Dimensions = "1200 × 1200 mm",
                    Thickness = "10.0 mm",
                    CartonCoverage = "2.88 sq.m / 2 slabs",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Deep Slate", "Cool Ash" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Natural Matte" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "Technical Color-Body Porcelain",
                        ["Water Absorption"] = "< 0.15%",
                        ["Abrasion Resistance"] = "PEI Class V",
                        ["Slip Resistance"] = "R10"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Extra-large square format minimizes joints", "Ideal for open-plan commercial foyers" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Floor", "Wall" }),
                    Show360View = true,
                    DefaultScene360 = "living-room",
                    IsActive = true,
                    IsFeatured = false
                },
                new()
                {
                    CategoryId = cats["3d-design-tiles"],
                    Name = "Cannele Fluted Sand 3D",
                    Slug = "cannele-fluted-sand-3d",
                    ProductCode = "DT-3D-501",
                    ShortDescription = "Sculptural vertically ribbed ceramic wall tile in warm ivory sand, crafted to catch grazing architectural light.",
                    Description = "Cannele Fluted Sand 3D introduces rhythmic vertical relief to spa bathrooms, boutique reception desks, and bedroom headboards. Precision-pressed channels align seamlessly from tile to tile.",
                    PrimaryImageUrl = "/images/tiles/fluted-3d-sand.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/tiles/fluted-3d-sand.jpg", "/images/surface-wall-bath.jpg" }),
                    Dimensions = "300 × 900 mm",
                    Thickness = "11.5 mm (Relief Profile)",
                    CartonCoverage = "1.08 sq.m / 4 tiles",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Warm Ivory Sand", "Travertine Cream" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Silky Architectural Matte" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "Rectified White-Body Wall Ceramic",
                        ["Water Absorption"] = "Glazed Impervious Surface",
                        ["Edge Profile"] = "Seamless Fluted Match",
                        ["Application Zone"] = "Interior Vertical Walls"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Continuous fluted alignment across joints", "Easy wipe-clean satin glaze", "Pairs cleanly with Calacatta & Travertine" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Wall" }),
                    Show360View = true,
                    DefaultScene360 = "bathroom",
                    IsActive = true,
                    IsFeatured = true
                },
                new()
                {
                    CategoryId = cats["3d-design-tiles"],
                    Name = "Spa Travertine Ribbed Wall",
                    Slug = "spa-travertine-ribbed-wall",
                    ProductCode = "DT-3D-504",
                    ShortDescription = "Architectural fluted wall cladding system with warm stone-rib texture for luxury wet rooms and feature alcoves.",
                    Description = "Designed for serene hospitality and residential bath suites, Spa Travertine Ribbed Wall delivers acoustic softening visuals and effortless steam resistance.",
                    PrimaryImageUrl = "/images/surface-wall-bath.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/surface-wall-bath.jpg", "/images/tiles/fluted-3d-sand.jpg" }),
                    Dimensions = "400 × 1200 mm",
                    Thickness = "11.0 mm",
                    CartonCoverage = "1.44 sq.m / 3 tiles",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Alabaster Sand", "Limestone Buff" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Chiseled Satin Matte" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "High-Density Wall Porcelain",
                        ["Water Absorption"] = "< 0.5%",
                        ["Chemical Resistance"] = "Class GA"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Ideal for LED cove grazing illumination", "Zero moisture absorption in shower enclosures" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Wall" }),
                    Show360View = true,
                    DefaultScene360 = "bathroom",
                    IsActive = true,
                    IsFeatured = false
                },
                new()
                {
                    CategoryId = cats["digital-printed-tiles"],
                    Name = "Venezia Heritage Terrazzo",
                    Slug = "venezia-heritage-terrazzo",
                    ProductCode = "DT-DG-601",
                    ShortDescription = "High-definition Venetian terrazzo porcelain infused with navy, ochre gold, and warm grey stone chips on cream.",
                    Description = "Venezia Heritage Terrazzo celebrates artisan Italian seminato flooring with ultra-crisp 1200 DPI digital glazing. Tailored specifically to complement Divya Traders' signature navy and brass architectural palette.",
                    PrimaryImageUrl = "/images/tiles/terrazzo-venetian.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/tiles/terrazzo-venetian.jpg", "/images/hero-wood-kitchen.jpg" }),
                    Dimensions = "600 × 1200 mm / 800 × 800 mm",
                    Thickness = "9.5 mm",
                    CartonCoverage = "1.44 sq.m / 2 slabs",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Cream Base", "Midnight Navy Chip", "Ochre Gold Chip" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Satin Lappato", "Natural Matte" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "HD Digital Glazed Porcelain",
                        ["Water Absorption"] = "< 0.2%",
                        ["Abrasion Resistance"] = "PEI Class IV",
                        ["Slip Resistance"] = "R10",
                        ["Print Resolution"] = "1200 DPI Multi-Pass Inkjet"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Stain-proof alternative to poured cement terrazzo", "Zero hairline cracking", "Vibrant color-fast mineral pigments" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Floor", "Wall" }),
                    Show360View = true,
                    DefaultScene360 = "kitchen",
                    IsActive = true,
                    IsFeatured = true
                },
                new()
                {
                    CategoryId = cats["digital-printed-tiles"],
                    Name = "Regal Navy & Gold Vein Slab",
                    Slug = "regal-navy-gold-vein-slab",
                    ProductCode = "DT-DG-605",
                    ShortDescription = "Signature architectural porcelain inspired by sapphire-navy stone interlaced with luminous metallic-gold mineral veins.",
                    Description = "A statement showcase creation from Divya Traders, Regal Navy & Gold Vein Slab brings bespoke luxury to boutique retail counters, executive boardrooms, and dramatic foyer floors.",
                    PrimaryImageUrl = "/images/surface-floor-lobby.jpg",
                    GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "/images/surface-floor-lobby.jpg", "/images/tiles/marble-nero-marquina.jpg" }),
                    Dimensions = "1200 × 2400 mm",
                    Thickness = "10.0 mm",
                    CartonCoverage = "2.88 sq.m / 1 grand slab",
                    ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Royal Navy", "Brushed Gold", "Ivory Trace" }),
                    FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Crystal Mirror Polish" }),
                    SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                    {
                        ["Body Composition"] = "Grand Format Vitrified Slab",
                        ["Water Absorption"] = "< 0.1%",
                        ["Abrasion Resistance"] = "PEI Class IV",
                        ["Edge Profile"] = "Rectified Book-Match"
                    }),
                    FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Signature Divya Traders brand edition", "High-gloss UV-cured crystalline protection" }),
                    ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Floor", "Wall" }),
                    Show360View = true,
                    DefaultScene360 = "living-room",
                    IsActive = true,
                    IsFeatured = false
                }
            };

            db.Products.AddRange(products);
            await db.SaveChangesAsync();
        }

        await SeedCatalogManifestAsync(db);

        if (!await db.PacardServices.AnyAsync())
        {
            db.PacardServices.AddRange(
                new PacardService
                {
                    Title = "PACARD Architectural Specification & BOQ Advisory",
                    Slug = "pacard-architectural-specification",
                    ServiceCode = "PAC-01",
                    ServiceType = "PACARD Advisory",
                    Summary = "End-to-end tile and surface specification consulting for architects, interior studios, and commercial developers.",
                    Description = "Our PACARD Specification Specialists review floor plans, traffic classifications (PEI), slip-resistance mandates (R10/R11), and substrate conditions to recommend optimal tile formats, adhesive systems, and carton quantity take-offs with wastage buffers.",
                    DeliverablesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Complete Surface BOQ & Area Calculation", "DIN/ISO Slip & Abrasion Compliance Dossier", "Grout & Adhesive Pairing Schedule" }),
                    ImageUrl = "/images/surface-floor-lobby.jpg",
                    IsActive = true,
                    DisplayOrder = 1
                },
                new PacardService
                {
                    Title = "PACARD Express Physical Sample & Swatch Fulfillment",
                    Slug = "pacard-sample-fulfillment",
                    ServiceCode = "PAC-02",
                    ServiceType = "PACARD Sample Lab",
                    Summary = "Curated architectural cut-sample boxes dispatched directly to your studio, project site, or client residence.",
                    Description = "Evaluate true surface glaze, veining depth, and tactile finish under your project's actual lighting before committing to a bulk order. Every sample kit includes technical datasheets and matching carton lot references.",
                    DeliverablesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Cut Porcelain Swatches (150×150mm)", "Lot & Shade Reference Card", "48-Hour Priority Dispatch" }),
                    ImageUrl = "/images/tiles/marble-calacatta.jpg",
                    IsActive = true,
                    DisplayOrder = 2
                },
                new PacardService
                {
                    Title = "PACARD Custom Waterjet Cutting & Edge Profiling",
                    Slug = "pacard-custom-fabrication",
                    ServiceCode = "PAC-03",
                    ServiceType = "PACARD Fabrication",
                    Summary = "Precision mitered edges, stair nosing grooves, skirting strips, and bespoke medallion waterjet fabrication.",
                    Description = "Transform standard large-format slabs into seamless vanity counters, pool coping bullnoses, and slip-grooved stair treads at our partner fabrication bay with zero chip tolerances.",
                    DeliverablesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "45° Mitered Apron Returns", "Anti-Slip Stair Tread Grooving", "Matching Baseboard Skirting" }),
                    ImageUrl = "/images/surface-wall-bath.jpg",
                    IsActive = true,
                    DisplayOrder = 3
                },
                new PacardService
                {
                    Title = "PACARD Commercial Work Order & Lot Traceability",
                    Slug = "pacard-work-order-traceability",
                    ServiceCode = "PAC-04",
                    ServiceType = "PACARD Trade Operations",
                    Summary = "Structured PO intake, single-lot dye/caliber reservation, palletized staging, and carton-level QC verification.",
                    Description = "Built around Divya Traders' strict Flooring & Tile Sales Work Order Policy, PACARD Trade Operations locks uniform shade lots and caliber codes across multi-phase commercial dispatches with complete packing lists and BOL documentation.",
                    DeliverablesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Single-Lot Shade & Caliber Lock", "Pre-Dispatch Quality & Carton Count Audit", "Advance Ship Notice & BOL Tracking" }),
                    ImageUrl = "/images/hero-marble-living.jpg",
                    IsActive = true,
                    DisplayOrder = 4
                },
                new PacardService
                {
                    Title = "PACARD On-Site Substrate & Installation Audit",
                    Slug = "pacard-installation-audit",
                    ServiceCode = "PAC-05",
                    ServiceType = "PACARD Field Support",
                    Summary = "Pre-installation moisture, flatness, and expansion-joint technical walkthroughs by certified surface engineers.",
                    Description = "Prevent lippage, hollow spots, and thermal tenting on large-format slab installations. Our field team inspects screed moisture, trowel notch selection, and leveling clip execution.",
                    DeliverablesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { "Screed Flatness & Moisture Check", "Large-Format Back-Buttering Demo", "Expansion Joint Layout Review" }),
                    ImageUrl = "/images/hero-terrace-stone.jpg",
                    IsActive = true,
                    DisplayOrder = 5
                }
            );
        }

        if (!await db.CatalogDocuments.AnyAsync())
        {
            db.CatalogDocuments.AddRange(
                new CatalogDocument
                {
                    Title = "Divya Traders Architectural Master Catalog",
                    Edition = "2026 Signature Edition",
                    Description = "Comprehensive digital showroom dossier featuring all six porcelain and ceramic tile collections, finish swatches, carton coverage metrics, and ISO technical charts.",
                    CategoryTag = "All Collections",
                    FileUrl = "/api/catalogs/1/download",
                    CoverImageUrl = "/images/hero-marble-living.jpg",
                    PageCount = 48,
                    FileSizeLabel = "Generated Live PDF",
                    IsActive = true,
                    DisplayOrder = 1
                },
                new CatalogDocument
                {
                    Title = "Outdoor Terrace, Garden & Pool Paver Specification Guide",
                    Edition = "2026 R11 Exterior Series",
                    Description = "Technical handbook for 20mm structural pavers, pedestal systems, frost-proof garden pathways, and barefoot slip-rated pool surrounds.",
                    CategoryTag = "Outdoor & Stone",
                    FileUrl = "/api/catalogs/2/download",
                    CoverImageUrl = "/images/hero-terrace-stone.jpg",
                    PageCount = 28,
                    FileSizeLabel = "Generated Live PDF",
                    IsActive = true,
                    DisplayOrder = 2
                },
                new CatalogDocument
                {
                    Title = "PACARD Commercial Trade & Work Order Dossier",
                    Edition = "Trade Partner Edition",
                    Description = "Specifications, carton coverage standards, lot traceability protocols, and PACARD fabrication services for architects and retail buyers.",
                    CategoryTag = "PACARD & Trade",
                    FileUrl = "/api/catalogs/3/download",
                    CoverImageUrl = "/images/surface-floor-lobby.jpg",
                    PageCount = 20,
                    FileSizeLabel = "Generated Live PDF",
                    IsActive = true,
                    DisplayOrder = 3
                }
            );
        }

        if (!await db.SiteContentBlocks.AnyAsync())
        {
            db.SiteContentBlocks.AddRange(
                new SiteContentBlock
                {
                    ContentKey = "company-intro",
                    Title = "Curated Architectural Surfaces Built on Precision & Trust",
                    Subtitle = "ABOUT DIVYA TRADERS",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        headline = "Where Architectural Vision Meets Kiln-Fired Precision",
                        lead = "For over two decades, Divya Traders has bridged international ceramic artistry with disciplined commercial supply.",
                        body = "From book-matched Italian marble porcelains to R11 outdoor terrace slabs, every collection in our digital showroom undergoes strict caliber calibration, lot traceability, and visual inspection before reaching your site.",
                        highlights = new[]
                        {
                            "Single-lot shade and caliber verification on every work order",
                            "Dedicated PACARD architectural advisory and physical sample dispatch",
                            "ISO 10545 certified water absorption, abrasion, and slip ratings"
                        },
                        primaryText = "Discover Our Heritage",
                        primaryLink = "/about",
                        secondaryText = "Download Catalog",
                        secondaryLink = "/resources/catalog",
                        images = new[]
                        {
                            new { url = "/images/surface-floor-lobby.jpg", alt = "Floor" },
                            new { url = "/images/surface-wall-bath.jpg", alt = "Wall" }
                        }
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "home-pacard-banner",
                    Title = "Beyond Tiles: Specification, Sample Lab & Work-Order Precision",
                    Subtitle = "PACARD Services",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        description = "Explore {count} specialized PACARD services—from BOQ calculation and custom waterjet profiling to single-lot commercial traceability and pre-installation site audits.",
                        primaryText = "Explore PACARD Services",
                        primaryLink = "/services",
                        secondaryText = "Contact Trade Desk",
                        secondaryLink = "/contact"
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "about",
                    Title = "About Divya Traders",
                    Subtitle = "CRAFTING ENDURING INTERIORS & EXTERIORS SINCE 2002",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        story = "Founded with a commitment to material integrity and reliable partner fulfillment, Divya Traders has grown into a premier architectural tile and surface curator serving discerning homeowners, interior designers, and national commercial accounts.",
                        visionLabel = "Our Vision",
                        visionTitle = "Visualizing Surfaces With Clarity",
                        vision = "To make world-class architectural surfaces effortless to discover, visualize in 360°, and specify with total confidence in quality and delivery.",
                        missionLabel = "Our Mission",
                        missionTitle = "Precision Supply & Lot Integrity",
                        mission = "Delivering batch-verified porcelain, timber-look, and sculptural wall collections backed by transparent technical specifications, responsive sample logistics, and disciplined work-order execution.",
                        pillarsHeading = "Why Architects & Commercial Buyers Choose Divya Traders",
                        pillars = new[]
                        {
                            new { title = "Verified Quality & Lot Traceability", desc = "Every carton is tracked by SKU, lot, shade, and caliber to guarantee uniform tone across expansive floorplates." },
                            new { title = "Design-First Curation", desc = "Over 480 contemporary textures spanning Calacatta marbles, European oaks, volcanic basalts, and 3D fluted ceramics." },
                            new { title = "PACARD Project Partnership", desc = "Dedicated technical advisory from concept moodboard and 360° room simulation through final site delivery." }
                        },
                        cta = new
                        {
                            title = "Ready to specify tiles for your upcoming space?",
                            description = "Browse collections or request physical samples directly from any product page.",
                            primaryText = "Explore Collections",
                            primaryLink = "/collections",
                            secondaryText = "Contact Us",
                            secondaryLink = "/contact"
                        }
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "warranty",
                    Title = "Product Warranty & Quality Assurance",
                    Subtitle = "STRUCTURAL INTEGRITY & LOT TRACEABILITY GUARANTEE",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        summary = "Divya Traders warrants all first-quality vitrified porcelain and glazed ceramic tiles against manufacturing defects in dimensional tolerance, water absorption, and surface crazing when installed in accordance with TCNA/ISO guidelines.",
                        periods = new[]
                        {
                            new { category = "Residential Interior Porcelain", duration = "15 Years Structural Warranty", coverage = "Covers manufacturing defects, delamination, and dye-lot fading under normal residential use." },
                            new { category = "Commercial High-Traffic Floors (PEI V)", duration = "10 Years Commercial Warranty", coverage = "Covers structural integrity and wear layer retention in hospitality, office, and retail lobbies." },
                            new { category = "Outdoor 20mm Stone Pavers", duration = "15 Years Frost & Weather Warranty", coverage = "Guarantees freeze-thaw stability, UV color fastness, and zero efflorescence." }
                        },
                        claimsHeading = "Verification & Claims Procedure",
                        claimsProcess = new[]
                        {
                            "Retain carton lot labels, caliber stamps, and your Divya Traders invoice / PO reference.",
                            "Inspect tiles for shade consistency and surface condition prior to adhesive setting (installation constitutes acceptance of visual appearance).",
                            "Submit any discrepancy claim before installation via our Contact page or PACARD Trade Desk with lot photos."
                        },
                        primaryText = "Read Installation Guide",
                        primaryLink = "/resources/installation-guide",
                        secondaryText = "Contact Quality Desk",
                        secondaryLink = "/contact"
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "installation-guide",
                    Title = "Tile Installation & Surface Care Guide",
                    Subtitle = "BEST PRACTICES FOR LASTING ARCHITECTURAL RESULTS",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        intro = "Proper substrate preparation, adhesive selection, and joint spacing ensure your Divya Traders tiles perform for decades without lippage or moisture issues.",
                        steps = new[]
                        {
                            new { step = "01", title = "Lot Verification & Dry Layout", detail = "Confirm all cartons share the same shade and caliber code. Blend tiles from 3–4 open boxes simultaneously during layout for natural tonal balance." },
                            new { step = "02", title = "Substrate Preparation", detail = "Ensure concrete screeds are cured (max 2.5% moisture), level within 3mm over 3m, and free of dust, grease, or curing compounds." },
                            new { step = "03", title = "Adhesive & Back-Buttering", detail = "Use C2TE S1/S2 polymer-modified flexible adhesive. For slabs >= 600×1200mm, apply adhesive to both substrate and tile back (100% coverage)." },
                            new { step = "04", title = "Rectified Joint Spacing & Leveling", detail = "Maintain a minimum 2mm grout joint for rectified indoor porcelain and 3–4mm for outdoor terrace installations using precision leveling clips." },
                            new { step = "05", title = "Grouting & First Clean", detail = "Apply stain-resistant epoxy or fine cementitious grout 24 hours after setting. Clean residual haze with a pH-neutral stone/porcelain cleanser." }
                        },
                        careHeading = "Ongoing Surface Maintenance & Care",
                        careTips = new[]
                        {
                            "Use pH-neutral detergents; avoid hydrofluoric acid or wax polishes on porcelain.",
                            "Place protective felt pads under heavy furniture legs on polished marble-look slabs.",
                            "Rinse outdoor R11 terrace pavers periodically with clean water and a soft nylon brush."
                        },
                        ctaText = "Schedule a PACARD On-Site Substrate & Installation Audit →",
                        ctaLink = "/services"
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "contact-info",
                    Title = "Visit or Connect with Divya Traders",
                    Subtitle = "SHOWROOM, SAMPLE DESK & COMMERCIAL INQUIRIES",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        showroomName = "Divya Traders Architectural Flagship Showroom",
                        address = "Plot 42, Ceramic & Design Avenue, Industrial Estate Phase II, Ahmedabad 380015, India",
                        phone = "+91 79 4800 2490",
                        tradePhone = "+91 98250 11842",
                        email = "showroom@divyatraders.com",
                        hours = "Monday – Saturday: 10:00 AM – 7:30 PM | Sunday: By Architectural Appointment"
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "home-sections",
                    Title = "Home Section Headings",
                    Subtitle = "HOME PAGE LABELS & LINKS",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        features = new
                        {
                            eyebrow = "Engineered Performance",
                            heading = "Tile Features & Architectural Benefits",
                            ctaText = "Explore Technical Standards",
                            ctaLink = "/features"
                        },
                        surfaces = new
                        {
                            eyebrow = "Spaces & Environments",
                            heading = "Explore by Surface Application",
                            description = "Select a space to inspect dedicated tile recommendations and preview surfaces inside an interactive 360° room."
                        },
                        collections = new
                        {
                            eyebrow = "Signature Categories",
                            heading = "Featured Tile Collections",
                            ctaText = "View All Collections",
                            ctaLink = "/collections",
                            cardCtaText = "Explore Collection"
                        },
                        featuredProducts = new
                        {
                            eyebrow = "360° Ready Designs",
                            heading = "Architects’ Most Specified Tiles",
                            ctaText = "Browse Full Directory",
                            ctaLink = "/collections"
                        }
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "features-page",
                    Title = "Tile Features & Architectural Engineering",
                    Subtitle = "PERFORMANCE & QUALITY STANDARDS",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        description = "Every porcelain slab and ceramic relief tile supplied by Divya Traders is tested to international ISO 10545 and DIN 51130 benchmarks for lasting structural performance.",
                        listHeading = "Technical Standards & Features"
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "surfaces-page",
                    Title = "Surface Applications",
                    Subtitle = "ARCHITECTURAL ENVIRONMENTS",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        description = "Every surface carries distinct structural, slip-resistance, and aesthetic requirements. Choose an application below to explore engineered tiles and 360° previews.",
                        listHeading = "All Surface Environments"
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "catalog-page",
                    Title = "Explore Every Surface Like a Showroom Lookbook",
                    Subtitle = "DIVYA TRADERS DIGITAL TILE CATALOG",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        description = "Browse tile designs organized by category in our interactive page-turning notebook catalog, inspect full-sheet details, or launch any tile in 360° room view.",
                        categoriesLabel = "Categories",
                        designsLabel = "Tile Designs",
                        pdfsLabel = "PDF Dossiers",
                        flipbookLabel = "Notebook Flipbook Catalog",
                        flipbookTitle = "Complete Divya Traders Catalog"
                    })
                },
                new SiteContentBlock
                {
                    ContentKey = "services-page",
                    Title = "PACARD Services",
                    Subtitle = "TRADE, ARCHITECTURAL & PROJECT DIVISION",
                    ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                    {
                        description = "End-to-end project support spanning architectural specification, express cut-sample kits, waterjet edge profiling, and strict single-lot commercial work-order fulfillment."
                    })
                }
            );
        }

        if (!await db.SiteContentBlocks.AnyAsync(b => b.ContentKey == "site-navigation"))
        {
            db.SiteContentBlocks.Add(new SiteContentBlock
            {
                ContentKey = "site-navigation",
                Title = "Navbar & Company Branding",
                Subtitle = "HEADER LOGO, UTILITY BAR & NAVIGATION MENU",
                ContentJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new
                {
                    companyName = "Divya Traders",
                    logoUrl = "/uploads/branding/divya-traders-logo.png",
                    utilityTagline = "Divya Traders Architectural Porcelain & Digital Tile Showroom",
                    utilityLinks = new object[]
                    {
                        new { label = "PACARD Services", href = "/services", highlight = false },
                        new { label = "Digital Catalog", href = "/catalog", highlight = true }
                    },
                    searchPlaceholder = "Search tiles or PACARD...",
                    menuItems = new object[]
                    {
                        new { label = "Home", href = "/", type = "link", isActive = true },
                        new { label = "Features", href = "/features", type = "link", isActive = true },
                        new { label = "Surface", href = "/surfaces", type = "link", isActive = true },
                        new { label = "Collections", href = "/collections", type = "collections", isActive = true },
                        new { label = "Catalog", href = "/catalog", type = "link", isActive = true },
                        new
                        {
                            label = "Resources",
                            href = "/resources",
                            type = "dropdown",
                            isActive = true,
                            children = new object[]
                            {
                                new { label = "Warranty & Assurance", href = "/resources/warranty", isActive = true },
                                new { label = "Installation Guide", href = "/resources/installation-guide", isActive = true },
                                new { label = "PACARD Services", href = "/services", isActive = true }
                            }
                        },
                        new { label = "About Us", href = "/about", type = "link", isActive = true },
                        new { label = "Contact Us", href = "/contact", type = "link", isActive = true }
                    }
                })
            });
        }

        await db.SaveChangesAsync();

        // Seed realistic initial inquiries & contact requests for dashboard analytics
        if (!await db.ProductInquiries.AnyAsync())
        {
            var prods = await db.Products.OrderBy(p => p.Id).ToListAsync();
            if (prods.Count >= 6)
            {
                var now = DateTime.UtcNow;
                db.ProductInquiries.AddRange(
                    new ProductInquiry { ReferenceNumber = "INQ-2026-1001", ProductId = prods[0].Id, ProductNameSnapshot = prods[0].Name, ProductCodeSnapshot = prods[0].ProductCode, InquiryType = "Request a Sample", CustomerName = "Aarav Mehta", CustomerEmail = "aarav@mehtastudio.in", CustomerPhone = "+91 98201 44120", CompanyName = "Mehta Architecture Studio", ProjectType = "Luxury Residence", EstimatedAreaSqFt = "2,400 sq.ft", Message = "Requesting cut samples of Calacatta Aurelia Gold in Silk Satin finish for client moodboard.", Status = "Completed", AdminNotes = "Sample kit dispatched via courier.", CreatedAtUtc = now.AddMonths(-3).AddDays(4) },
                    new ProductInquiry { ReferenceNumber = "INQ-2026-1002", ProductId = prods[0].Id, ProductNameSnapshot = prods[0].Name, ProductCodeSnapshot = prods[0].ProductCode, InquiryType = "Enquire About This Tile", CustomerName = "Neha Kapoor", CustomerEmail = "neha@kapoorinteriors.com", CustomerPhone = "+91 98112 78231", CompanyName = "Kapoor Interiors", ProjectType = "Hospitality Lobby", EstimatedAreaSqFt = "5,800 sq.ft", Message = "Need single-lot availability and carton pricing schedule for 1200x2400mm slabs.", Status = "In Progress", AdminNotes = "Lot 24B reserved pending PO.", CreatedAtUtc = now.AddMonths(-2).AddDays(11) },
                    new ProductInquiry { ReferenceNumber = "INQ-2026-1003", ProductId = prods[2].Id, ProductNameSnapshot = prods[2].Name, ProductCodeSnapshot = prods[2].ProductCode, InquiryType = "Request a Sample", CustomerName = "Rohan Deshmukh", CustomerEmail = "rohan@deshmukhbuilders.com", CustomerPhone = "+91 97650 33019", CompanyName = "Deshmukh Realty", ProjectType = "Penthouse Kitchen & Living", EstimatedAreaSqFt = "1,850 sq.ft", Message = "Interested in Nordic Honey Oak Plank R10 grip version.", Status = "Completed", AdminNotes = "Delivered sample box.", CreatedAtUtc = now.AddMonths(-2).AddDays(19) },
                    new ProductInquiry { ReferenceNumber = "INQ-2026-1004", ProductId = prods[4].Id, ProductNameSnapshot = prods[4].Name, ProductCodeSnapshot = prods[4].ProductCode, InquiryType = "Enquire About This Tile", CustomerName = "Vikram Sethi", CustomerEmail = "vikram@sethilandscapes.in", CustomerPhone = "+91 99104 51200", CompanyName = "Sethi Landscape Design", ProjectType = "Pool Terrace & Garden", EstimatedAreaSqFt = "3,200 sq.ft", Message = "Checking 20mm paver pedestal compatibility for Valser Basalt Charcoal.", Status = "In Progress", AdminNotes = "PACARD advisory call scheduled.", CreatedAtUtc = now.AddMonths(-1).AddDays(6) },
                    new ProductInquiry { ReferenceNumber = "INQ-2026-1005", ProductId = prods[8].Id, ProductNameSnapshot = prods[8].Name, ProductCodeSnapshot = prods[8].ProductCode, InquiryType = "Request a Sample", CustomerName = "Priya Nair", CustomerEmail = "priya@nairdesignlab.com", CustomerPhone = "+91 98451 67009", CompanyName = "Nair Design Lab", ProjectType = "Boutique Spa", EstimatedAreaSqFt = "950 sq.ft", Message = "Need Cannele Fluted Sand 3D sample for bathroom vanity feature wall.", Status = "New", AdminNotes = "", CreatedAtUtc = now.AddDays(-5) },
                    new ProductInquiry { ReferenceNumber = "INQ-2026-1006", ProductId = prods[10].Id, ProductNameSnapshot = prods[10].Name, ProductCodeSnapshot = prods[10].ProductCode, InquiryType = "Enquire About This Tile", CustomerName = "Siddharth Joshi", CustomerEmail = "siddharth@urbancraft.in", CustomerPhone = "+91 98254 90211", CompanyName = "UrbanCraft Cafes", ProjectType = "Commercial Cafe Floor", EstimatedAreaSqFt = "1,400 sq.ft", Message = "Loved the terrazzo finish in 360° preview. Please share lead time for 800x800mm.", Status = "New", AdminNotes = "", CreatedAtUtc = now.AddDays(-2) }
                );
            }
        }

        if (!await db.ContactRequests.AnyAsync())
        {
            var now = DateTime.UtcNow;
            db.ContactRequests.AddRange(
                new ContactRequest { ReferenceNumber = "CNT-2026-2001", Name = "Karan Malhotra", Email = "karan@malhotrahomes.in", Phone = "+91 98180 22314", Company = "Malhotra Homes", Subject = "Showroom Architectural Appointment", Message = "Would like to schedule a private walkthrough with our architect for a 4-villa project.", Status = "Resolved", AdminNotes = "Appointment completed on Saturday.", CreatedAtUtc = now.AddMonths(-2).AddDays(8) },
                new ContactRequest { ReferenceNumber = "CNT-2026-2002", Name = "Ananya Verma", Email = "ananya@vermaassociates.com", Phone = "+91 98251 88102", Company = "Verma & Associates", Subject = "PACARD Commercial Trade Onboarding", Message = "Requesting trade catalog and work-order specification sheet for upcoming hospitality tender.", Status = "In Progress", AdminNotes = "Trade dossier emailed.", CreatedAtUtc = now.AddMonths(-1).AddDays(12) },
                new ContactRequest { ReferenceNumber = "CNT-2026-2003", Name = "Devansh Patel", Email = "devansh@patelestates.in", Phone = "+91 98795 41002", Company = "Patel Estates", Subject = "Outdoor Terrace Slip Rating Query", Message = "Can you advise on R11 vs R10 for an open coastal balcony terrace?", Status = "New", AdminNotes = "", CreatedAtUtc = now.AddDays(-3) }
            );
        }

        await db.SaveChangesAsync();
    }

    private sealed class SeedManifestItem
    {
        public string CategorySlug { get; set; } = "";
        public string Name { get; set; } = "";
        public string Slug { get; set; } = "";
        public string ProductCode { get; set; } = "";
        public string ShortDescription { get; set; } = "";
        public string Description { get; set; } = "";
        public string PrimaryImageUrl { get; set; } = "";
        public string Dimensions { get; set; } = "600 × 1200 mm";
        public string Thickness { get; set; } = "9.5 mm";
        public string CartonCoverage { get; set; } = "1.44 sq.m / 2 slabs";
        public List<string> Colors { get; set; } = new();
        public List<string> Finishes { get; set; } = new();
        public List<string> Applications { get; set; } = new();
        public string DefaultScene360 { get; set; } = "living-room";
        public bool IsFeatured { get; set; }
    }

    private static async Task SeedCatalogManifestAsync(DivyaTraders.Infrastructure.Persistence.Context.ApplicationDbContext db)
    {
        var candidates = new[]
        {
            Path.Combine(AppContext.BaseDirectory, "Data", "tile-catalog-seed.json"),
            Path.Combine(Directory.GetCurrentDirectory(), "Data", "tile-catalog-seed.json")
        };
        var path = candidates.FirstOrDefault(File.Exists);
        if (path == null) return;

        var json = await File.ReadAllTextAsync(path);
        var items = JsonSerializer.Deserialize<List<SeedManifestItem>>(json, new JsonSerializerOptions(JsonSerializerDefaults.Web));
        if (items == null || items.Count == 0) return;

        var cats = await db.Categories.ToDictionaryAsync(c => c.Slug, c => c.Id);
        var existingCodes = new HashSet<string>(
            await db.Products.IgnoreQueryFilters().Select(p => p.ProductCode).ToListAsync(),
            StringComparer.OrdinalIgnoreCase);
        var existingSlugs = new HashSet<string>(
            await db.Products.IgnoreQueryFilters().Select(p => p.Slug).ToListAsync(),
            StringComparer.OrdinalIgnoreCase);

        var toAdd = new List<Product>();
        int seq = 1000;
        foreach (var item in items)
        {
            seq++;
            if (!cats.TryGetValue(item.CategorySlug, out var catId)) continue;

            // Ensure globally unique product code even if manifest prefix collides with initial curated 12
            var code = item.ProductCode;
            if (existingCodes.Contains(code))
            {
                var parts = code.Split('-');
                code = parts.Length >= 2 ? $"{parts[0]}-{parts[1]}-{seq}" : $"DT-{seq}";
            }
            if (existingCodes.Contains(code) || existingSlugs.Contains(item.Slug)) continue;

            existingCodes.Add(code);
            existingSlugs.Add(item.Slug);

            var colors = item.Colors.Count > 0 ? item.Colors : new List<string> { "Natural Mineral", "Architectural Tone" };
            var finishes = item.Finishes.Count > 0 ? item.Finishes : new List<string> { "Satin Matte" };
            var apps = item.Applications.Count > 0 ? item.Applications : new List<string> { "Floor", "Wall" };

            toAdd.Add(new Product
            {
                CategoryId = catId,
                Name = item.Name,
                Slug = item.Slug,
                ProductCode = code,
                ShortDescription = item.ShortDescription,
                Description = item.Description,
                PrimaryImageUrl = item.PrimaryImageUrl,
                GalleryImagesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[] { item.PrimaryImageUrl }),
                Dimensions = item.Dimensions,
                Thickness = item.Thickness,
                CartonCoverage = item.CartonCoverage,
                ColorsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(colors),
                FinishesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(finishes),
                SpecificationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new Dictionary<string, string>
                {
                    ["Body Composition"] = "Vitrified Architectural Porcelain",
                    ["Water Absorption"] = "< 0.2% (ISO 10545-3)",
                    ["Abrasion Resistance"] = "PEI Class IV",
                    ["Edge Profile"] = "Precision Rectified",
                    ["Chemical & Stain"] = "Class A / Class 5 Resistant"
                }),
                FeaturesJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(new[]
                {
                    "Lot & caliber verified supply",
                    "Stain, moisture, and scratch resistant surface",
                    "360° room visualizer ready"
                }),
                ApplicationsJson = DivyaTraders.Application.Common.Helpers.JsonMappingHelper.Serialize(apps),
                Show360View = true,
                DefaultScene360 = string.IsNullOrWhiteSpace(item.DefaultScene360) ? "living-room" : item.DefaultScene360,
                IsActive = true,
                IsFeatured = false
            });
        }

        if (toAdd.Count > 0)
        {
            db.Products.AddRange(toAdd);
            await db.SaveChangesAsync();
        }
    }
}
