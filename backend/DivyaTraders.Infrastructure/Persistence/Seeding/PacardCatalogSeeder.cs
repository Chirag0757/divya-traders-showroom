using DivyaTraders.Application.Common.Helpers;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Infrastructure.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Seeding;

public static class PacardCatalogSeeder
{
    public static async Task SeedDivisionsAndPowerCatalogAsync(ApplicationDbContext db)
    {
        // 1. Seed / keep Business Divisions aligned
        var tilesDivision = await db.BusinessDivisions.FirstOrDefaultAsync(d => d.Slug == "tiles-surfaces");
        if (tilesDivision == null)
        {
            tilesDivision = new BusinessDivision
            {
                Name = "Tiles & Surfaces",
                Slug = "tiles-surfaces",
                Tagline = "Architectural porcelain slabs, timber planks, outdoor stone pavers, and sculpted 3D walls.",
                Description = "Explore Divya Traders' curated marble-look, wood-look, stone-look, concrete-look, 3D architectural, and digital printed tile collections backed by strict lot traceability and 360° room previews.",
                ImageUrl = "/images/hero-marble-living.jpg",
                IconName = "layers",
                ProductTemplateType = "tile",
                Show360ByDefault = true,
                PrimarySpecLabel = "Dimensions",
                SecondarySpecLabel = "Thickness",
                TertiarySpecLabel = "Carton Coverage",
                IsActive = true,
                IsFeatured = true,
                DisplayOrder = 1
            };
            db.BusinessDivisions.Add(tilesDivision);
            await db.SaveChangesAsync();
        }

        var powerDivision = await db.BusinessDivisions.FirstOrDefaultAsync(d => d.Slug == "power-energy");
        if (powerDivision == null)
        {
            powerDivision = new BusinessDivision
            {
                Name = "Power & Energy Solutions",
                Slug = "power-energy",
                Tagline = "Smart power backup, BESS energy storage, EV charging, voltage stabilization, industrial batteries, and turnkey EPC.",
                Description = "Powered by Pacard Power — Authorized Partner for ABB & HBL with 30+ years of electrical engineering expertise across 20+ Indian states. Trusted by Reliance, Adani Group, IOCL, BPCL, HPCL, BSNL, Zydus, Asian Paints, Taj Hotels, Indian Air Force, and Indian Navy.",
                ImageUrl = "/images/power/division-power-hero.jpg",
                IconName = "zap",
                ProductTemplateType = "power-equipment",
                Show360ByDefault = false,
                PrimarySpecLabel = "Capacity / Rating",
                SecondarySpecLabel = "Architecture / Config",
                TertiarySpecLabel = "Protection / Standards",
                IsActive = true,
                IsFeatured = true,
                DisplayOrder = 2
            };
            db.BusinessDivisions.Add(powerDivision);
            await db.SaveChangesAsync();
        }
        else if (powerDivision.ImageUrl != "/images/power/division-power-hero.jpg")
        {
            powerDivision.ImageUrl = "/images/power/division-power-hero.jpg";
            powerDivision.UpdatedAtUtc = DateTime.UtcNow;
            await db.SaveChangesAsync();
        }

        // 2. Backfill unassigned tile categories -> Tiles & Surfaces
        var unassignedCategories = await db.Categories
            .Where(c => c.BusinessDivisionId == null)
            .ToListAsync();
        if (unassignedCategories.Count > 0)
        {
            foreach (var cat in unassignedCategories)
            {
                cat.BusinessDivisionId = tilesDivision.Id;
                cat.UpdatedAtUtc = DateTime.UtcNow;
            }
            await db.SaveChangesAsync();
        }

        // 3. Upsert Power & Energy Categories with distinct images
        var powerCategoriesSpec = new[]
        {
            new Category
            {
                BusinessDivisionId = powerDivision.Id,
                Name = "Battery Energy Storage (BESS)",
                Slug = "battery-energy-storage-bess",
                Description = "Modular liquid-cooled LFP battery energy storage systems from 36 kWh to 5 MWh for C&I backup, peak shaving, solar integration, and utility-scale grid support.",
                ImageUrl = "/images/power/bess-flux-261.jpg",
                IsActive = true,
                IsFeatured = true,
                DisplayOrder = 10
            },
            new Category
            {
                BusinessDivisionId = powerDivision.Id,
                Name = "EV Charging Solutions",
                Slug = "ev-charging-solutions",
                Description = "BIS & CE certified AC portable, commercial wall/pedestal, DC fast (30–400 kW), ultra-fast split (360–800 kW), and 1200 kW power dispenser chargers with OCPP CMS.",
                ImageUrl = "/images/power/ev-ultra-fast-split.jpg",
                IsActive = true,
                IsFeatured = true,
                DisplayOrder = 11
            },
            new Category
            {
                BusinessDivisionId = powerDivision.Id,
                Name = "UPS Systems",
                Slug = "ups-systems",
                Description = "Enterprise online and modular Uninterruptible Power Supply systems engineered for hospitals, data centers, industrial plants, and mission-critical offices.",
                ImageUrl = "/images/power/ups-online-modular.jpg",
                IsActive = true,
                IsFeatured = true,
                DisplayOrder = 12
            },
            new Category
            {
                BusinessDivisionId = powerDivision.Id,
                Name = "Voltage Stabilizers",
                Slug = "voltage-stabilizers",
                Description = "Standalone, modular, and microprocessor-controlled active voltage stabilizers protecting sensitive machinery, CNC plants, labs, and commercial infrastructure.",
                ImageUrl = "/images/power/stabilizer-standalone.jpg",
                IsActive = true,
                IsFeatured = true,
                DisplayOrder = 13
            },
            new Category
            {
                BusinessDivisionId = powerDivision.Id,
                Name = "Industrial Batteries",
                Slug = "industrial-batteries",
                Description = "Sealed, low-maintenance industrial battery banks built for harsh Indian climatic conditions with long service life and IoT-enabled monitoring.",
                ImageUrl = "/images/power/real-battery-room-wide.jpg",
                IsActive = true,
                IsFeatured = true,
                DisplayOrder = 14
            },
            new Category
            {
                BusinessDivisionId = powerDivision.Id,
                Name = "Cable Reel Management",
                Slug = "cable-reel-management",
                Description = "Manual, spring-driven, motorized, mobile cart, and fixed-mounted cable reel systems for efficient storage, deployment, and retrieval of power and control cables.",
                ImageUrl = "/images/services/cable-reel-management.jpg",
                IsActive = true,
                IsFeatured = false,
                DisplayOrder = 15
            },
            new Category
            {
                BusinessDivisionId = powerDivision.Id,
                Name = "Electrical Turnkey & EPC",
                Slug = "electrical-turnkey-epc",
                Description = "Single-partner electrical project execution (design, supply, installation, testing, commissioning, AMC) alongside Prem Electricals OFC & telecom TI services.",
                ImageUrl = "/images/services/electrical-turnkey.jpg",
                IsActive = true,
                IsFeatured = false,
                DisplayOrder = 16
            }
        };

        var existingCats = await db.Categories.ToDictionaryAsync(c => c.Slug, StringComparer.OrdinalIgnoreCase);
        foreach (var spec in powerCategoriesSpec)
        {
            if (existingCats.TryGetValue(spec.Slug, out var existing))
            {
                existing.ImageUrl = spec.ImageUrl;
                existing.Description = spec.Description;
                existing.BusinessDivisionId = powerDivision.Id;
                existing.UpdatedAtUtc = DateTime.UtcNow;
            }
            else
            {
                db.Categories.Add(spec);
                existingCats[spec.Slug] = spec;
            }
        }
        await db.SaveChangesAsync();

        var catsBySlug = await db.Categories.ToDictionaryAsync(c => c.Slug, c => c.Id, StringComparer.OrdinalIgnoreCase);
        var existingByCode = await db.Products.IgnoreQueryFilters()
            .ToDictionaryAsync(p => p.ProductCode, StringComparer.OrdinalIgnoreCase);

        void UpsertPowerProduct(
            string categorySlug,
            string code,
            string name,
            string brand,
            string primarySpec,
            string secondarySpec,
            string tertiarySpec,
            string shortDesc,
            string fullDesc,
            string primaryImageUrl,
            string[] galleryImages,
            string[] optionsOrColors,
            string[] variants,
            string[] applications,
            string[] features,
            Dictionary<string, string> specs,
            bool isFeatured = false)
        {
            if (!catsBySlug.TryGetValue(categorySlug, out var catId)) return;
            var slug = JsonMappingHelper.Slugify(name);

            if (existingByCode.TryGetValue(code, out var existing))
            {
                existing.CategoryId = catId;
                existing.Name = name;
                existing.Brand = brand;
                existing.ShortDescription = shortDesc;
                existing.Description = fullDesc;
                existing.PrimaryImageUrl = primaryImageUrl;
                existing.GalleryImagesJson = JsonMappingHelper.Serialize(galleryImages);
                existing.Dimensions = primarySpec;
                existing.Thickness = secondarySpec;
                existing.CartonCoverage = tertiarySpec;
                existing.ColorsJson = JsonMappingHelper.Serialize(optionsOrColors);
                existing.FinishesJson = JsonMappingHelper.Serialize(variants);
                existing.SpecificationsJson = JsonMappingHelper.Serialize(specs);
                existing.FeaturesJson = JsonMappingHelper.Serialize(features);
                existing.ApplicationsJson = JsonMappingHelper.Serialize(applications);
                existing.IsFeatured = isFeatured;
                existing.UpdatedAtUtc = DateTime.UtcNow;
                return;
            }

            var prod = new Product
            {
                CategoryId = catId,
                Name = name,
                Slug = slug,
                ProductCode = code,
                Brand = brand,
                ShortDescription = shortDesc,
                Description = fullDesc,
                PrimaryImageUrl = primaryImageUrl,
                GalleryImagesJson = JsonMappingHelper.Serialize(galleryImages),
                Dimensions = primarySpec,
                Thickness = secondarySpec,
                CartonCoverage = tertiarySpec,
                ColorsJson = JsonMappingHelper.Serialize(optionsOrColors),
                FinishesJson = JsonMappingHelper.Serialize(variants),
                SpecificationsJson = JsonMappingHelper.Serialize(specs),
                FeaturesJson = JsonMappingHelper.Serialize(features),
                ApplicationsJson = JsonMappingHelper.Serialize(applications),
                Show360View = false,
                DefaultScene360 = "living-room",
                IsActive = true,
                IsFeatured = isFeatured,
                IsOutOfStock = false
            };
            db.Products.Add(prod);
            existingByCode[code] = prod;
        }

        // ==================== A. BESS (from Pacard BESS.pdf) ====================
        UpsertPowerProduct(
            "battery-energy-storage-bess", "PW-BESS-261", "FLUX 261 kWh Liquid-Cooled BESS", "Pacard / FLUX",
            "261 kWh (Scalable to 2 MWh)", "400V · Liquid-Cooled LFP", "IP55 · Aerosol + Water",
            "Compact modular 261 kWh LFP battery energy storage cabinet for C&I backup, peak shaving, and solar integration.",
            "The FLUX 261 kWh is a factory-integrated, liquid-cooled Battery Energy Storage System built around safe LFP (Lithium Iron Phosphate) chemistry and 400V AC architecture. Designed for commercial campuses, factories, hospitals, and EV charging plazas, multiple cabinets can be paralleled seamlessly up to 2 MWh. Multi-layer protection combines an IP55 weatherproof outdoor enclosure, dual aerosol + water fire suppression, and real-time EMS monitoring over RS485 and Ethernet.",
            "/images/power/bess-flux-261.jpg",
            new[] { "/images/power/bess-flux-261.jpg", "/images/power/bess-bespoke.jpg", "/images/power/division-power-hero.jpg" },
            new[] { "400V Architecture", "Outdoor IP55 Cabinet", "Parallel up to 2 MWh" },
            new[] { "261 kWh Single Cabinet", "522 kWh Dual Parallel", "1–2 MWh Multi-Cabinet Bank" },
            new[] { "Commercial & Industrial", "Peak Shaving", "Solar Integration", "EV Charging Hubs" },
            new[]
            {
                "Modular liquid-cooled thermal management for uniform cell life",
                "High-safety LFP (Lithium Iron Phosphate) chemistry",
                "Dual-layer aerosol + water fire suppression system",
                "IP55 outdoor-rated weather-sealed steel cabinet",
                "Open EMS integration via RS485 & Ethernet",
                "Fast turnkey commissioning on compact concrete pad"
            },
            new Dictionary<string, string>
            {
                ["System Capacity"] = "261 kWh (scalable up to 2 MWh via parallel cabinets)",
                ["System Voltage"] = "400V Architecture",
                ["Battery Chemistry"] = "LFP (Lithium Iron Phosphate)",
                ["Thermal Management"] = "Liquid-Cooled Modular Loop",
                ["Enclosure Protection"] = "IP55 Outdoor Rated",
                ["Fire Suppression"] = "Integrated Aerosol + Water Suppression",
                ["Communication"] = "RS485 / Ethernet",
                ["Operating Mode"] = "Peak Shaving, Backup Power, Time-of-Use, Solar Shifting",
                ["Primary Applications"] = "C&I Backup, Manufacturing Plants, Hospitals, EV Hubs"
            },
            isFeatured: true);

        UpsertPowerProduct(
            "battery-energy-storage-bess", "PW-BESS-418", "FLUX 418 kWh Containerized BESS", "Pacard / FLUX",
            "418 kWh", "1331V DC · Liquid-Cooled", "IP55 · -30°C to 55°C",
            "High-voltage 1331V DC outdoor liquid-cooled LFP storage unit engineered for industrial plants and renewable projects.",
            "Engineered for demanding outdoor commercial, industrial, and solar/wind integration projects, the FLUX 418 kWh delivers high-voltage 1331V DC LFP energy storage in a compact containerized footprint. Features precision liquid cooling, aerosol fire suppression, wide environmental resilience (-30°C to 55°C, up to 4000 m altitude, 0–95% RH), and full SCADA/EMS compatibility across CAN, Ethernet, RS485, Modbus TCP, IEC104, and RTU.",
            "/images/power/bess-flux-418.jpg",
            new[] { "/images/power/bess-flux-418.jpg", "/images/power/bess-flux-5mwh.jpg", "/images/power/division-power-hero.jpg" },
            new[] { "1331V DC High Voltage", "Outdoor Containerized", "Altitude up to 4000 m" },
            new[] { "418 kWh Standard Module", "Multi-Unit Solar Microgrid Array" },
            new[] { "Industrial Plants", "Solar & Wind Integration", "Microgrids", "Peak Demand Control" },
            new[]
            {
                "High-efficiency 1331V DC string architecture",
                "Outdoor IP55 containerized liquid-cooled enclosure",
                "Automatic aerosol fire suppression & BMS protection",
                "Full SCADA/EMS suite: Modbus TCP, IEC104, CAN, RS485, RTU",
                "Engineered for -30°C to 55°C and 0–95% relative humidity",
                "Certified high-altitude operation up to 4000 meters"
            },
            new Dictionary<string, string>
            {
                ["Energy Capacity"] = "418 kWh",
                ["DC Architecture"] = "1331V DC",
                ["Battery Chemistry"] = "LFP (Lithium Iron Phosphate)",
                ["Cooling System"] = "Liquid-Cooled Modular",
                ["Enclosure Rating"] = "IP55 (Outdoor Containerized)",
                ["Fire Suppression"] = "Integrated Aerosol System",
                ["Communication Protocols"] = "CAN / Ethernet / RS485 / Modbus TCP / IEC104 / RTU",
                ["Operating Temperature"] = "-30°C to 55°C",
                ["Humidity & Altitude"] = "0–95% RH (non-condensing) · Up to 4000 m"
            });

        UpsertPowerProduct(
            "battery-energy-storage-bess", "PW-BESS-5015", "FLUX 5 MWh Utility-Scale BESS", "Pacard / FLUX",
            "5015 kWh (5 MWh)", "1331V · Containerized (~42t)", "IP55 · Aerosol + Water (Opt.)",
            "Utility-scale 5015 kWh containerized LFP storage system built for grid support, substations, and large solar parks.",
            "Designed for utility-scale renewable firming, grid stabilization, and megawatt-class energy shifting, the FLUX 5 MWh consolidates 5015 kWh of high-density LFP storage into a single pre-engineered IP55 container (~42 tons). Built for harsh ambient conditions (-20°C to 55°C, 5–95% humidity, up to 4000 m elevation) with RS485/Ethernet telemetry and optional dual aerosol + water fire suppression.",
            "/images/power/bess-flux-5mwh.jpg",
            new[] { "/images/power/bess-flux-5mwh.jpg", "/images/power/bess-flux-418.jpg", "/images/power/division-power-hero.jpg" },
            new[] { "5015 kWh Utility Block", "20-ft Class Container (~42t)", "1331V DC Architecture" },
            new[] { "5 MWh Standard Container", "Multi-Container Grid Plant (10–100+ MWh)" },
            new[] { "Utility Grid Support", "Solar & Wind Parks", "Substations", "Frequency Regulation" },
            new[]
            {
                "5015 kWh usable utility-scale energy storage per container",
                "Rugged pre-wired IP55 container (~42 tons) reduces EPC time",
                "High-voltage 1331V DC platform for large PCS compatibility",
                "Optional integrated aerosol + water fire suppression",
                "RS485 & Ethernet SCADA/EMS interface ready",
                "Proven environmental envelope: -20°C to 55°C, up to 4000 m"
            },
            new Dictionary<string, string>
            {
                ["Total Capacity"] = "5015 kWh (5 MWh Class)",
                ["System Voltage"] = "1331V DC",
                ["Container Form Factor"] = "Utility-Scale Container (~42 tons)",
                ["Battery Chemistry"] = "LFP (Lithium Iron Phosphate)",
                ["Enclosure Protection"] = "IP55",
                ["Fire Suppression"] = "Optional Aerosol + Water Suppression",
                ["Communication"] = "RS485 / Ethernet",
                ["Operating Temperature"] = "-20°C to 55°C",
                ["Humidity & Altitude"] = "5–95% RH · Up to 4000 m"
            });

        UpsertPowerProduct(
            "battery-energy-storage-bess", "PW-BESS-BSP", "BESPOKE Modular BESS (36 kWh – 5 MWh)", "Pacard / FLUX",
            "36 kWh – 5 MWh", "48V–1500V DC · Custom", "IP55–IP65 · EMS Ready",
            "Custom-engineered modular LFP energy storage configured as indoor/outdoor cabinets or containers with air or liquid cooling.",
            "When standard ratings do not match your site's load profile, footprint, or voltage bus, BESPOKE BESS delivers a purpose-built LFP architecture spanning 36 kWh to 5 MWh and 48V to 1500V DC. Select air-cooled or liquid-cooled thermal loops, indoor cabinet or containerized housing, IP55–IP65 environmental sealing, integrated fire suppression, and open EMS communication protocols.",
            "/images/power/bess-bespoke.jpg",
            new[] { "/images/power/bess-bespoke.jpg", "/images/power/bess-flux-261.jpg", "/images/power/bess-flux-418.jpg" },
            new[] { "48V–1500V DC Custom", "Air or Liquid Cooling", "IP55–IP65 Protection" },
            new[] { "Commercial Cabinet (36–260 kWh)", "Containerized (400 kWh–5 MWh)" },
            new[] { "C&I Backup", "Renewable Integration", "EV Charging Hubs", "Microgrids & Grid Support" },
            new[]
            {
                "Tailored energy sizing from 36 kWh up to 5 MWh",
                "Wide custom DC bus range: 48V to 1500V DC",
                "Choice of air-cooled or liquid-cooled LFP modules",
                "Indoor cabinet or rugged outdoor containerized builds",
                "IP55–IP65 enclosure rating with integrated fire suppression",
                "EMS-ready with CAN, Ethernet, RS485, Modbus & IEC104"
            },
            new Dictionary<string, string>
            {
                ["Capacity Range"] = "36 kWh – 5 MWh (Custom Engineered)",
                ["Voltage Architecture"] = "48V – 1500V DC",
                ["Cooling Options"] = "Air-Cooled or Liquid-Cooled",
                ["Form Factor"] = "Cabinet / Containerized",
                ["Battery Chemistry"] = "LFP (Lithium Iron Phosphate)",
                ["Enclosure Rating"] = "IP55 – IP65",
                ["Fire Suppression"] = "Integrated Multi-Stage Fire Suppression",
                ["Communication"] = "CAN / Ethernet / RS485 / Modbus / IEC104 / EMS Ready",
                ["Operating Environment"] = "-30°C to 55°C · 0–95% RH · Up to 4000 m"
            });

        // ==================== B. EV CHARGERS (E-FUEL & Pacard PDFs + Website) ====================
        UpsertPowerProduct(
            "ev-charging-solutions", "PW-EV-ACP", "E-FUEL AC Portable EV Charger", "E-FUEL",
            "3.3 / 7.4 / 11 / 22 kW", "Portable AC Plug-in", "BIS & CE Ready",
            "Compact on-the-go portable AC EV charging kit from 3.3 kW to 22 kW for two-wheelers, passenger EVs, and travel fleets.",
            "Designed for effortless everyday and roadside charging, the E-FUEL AC Portable EV Charger range spans 3.3 kW, 7.4 kW, 11 kW, and 22 kW outputs. Featuring a rugged sealed inline control box, live LED status indicator bar, ergonomic Type-2 charging connector, and built-in electrical safety protections, it delivers reliable plug-and-charge power wherever an AC socket is available.",
            "/images/power/ev-ac-portable.jpg",
            new[] { "/images/power/ev-ac-portable.jpg", "/images/power/ev-ac-commercial.jpg" },
            new[] { "Single-Phase & 3-Phase", "Ergonomic Type-2 Gun", "Portable Control Box" },
            new[] { "3.3 kW Compact", "7.4 kW Fast Portable", "11 kW 3-Phase", "22 kW High-Power" },
            new[] { "Home Garages", "Travel & Emergency", "Two-Wheelers & Cars", "Light Commercial Fleets" },
            new[]
            {
                "Plug-and-charge portable convenience with zero civil work",
                "Wide capacity lineup: 3.3 kW, 7.4 kW, 11 kW & 22 kW",
                "Built-in LED charging status & fault indication bar",
                "Over-voltage, under-voltage, earth-leakage & thermal guards",
                "Weather-sealed inline smart control box for outdoor use",
                "Compatible with major Indian passenger & commercial EVs"
            },
            new Dictionary<string, string>
            {
                ["Output Capacities"] = "3.3 kW / 7.4 kW / 11 kW / 22 kW",
                ["Charging Mode"] = "AC Portable (On-the-Go)",
                ["Connector Standard"] = "Type-2 / Country-Specific Plug Options",
                ["Safety Protections"] = "Over-Current, Over-Temp, Surge & Earth Leakage Protection",
                ["User Interface"] = "LED Status Indicator Bar",
                ["Manufacturer / Brand"] = "E-FUEL (Pacard Power)"
            });

        UpsertPowerProduct(
            "ev-charging-solutions", "PW-EV-ACC", "AC Home & Commercial EV Chargers (3.5–22 kW)", "E-FUEL / Pacard",
            "3.5 / 7.4 / 11 / 22 kW", "Wall / Pedestal · OCPP", "RFID · Solar Compatible",
            "Smart OCPP-enabled AC chargers for homes, housing societies, offices, malls, and commercial parking garages.",
            "Available in four tailored power tiers — 3.5 kW Basic Home (small EVs & two-wheelers), 7.4 kW Fast Home (residences & workplaces), 11 kW High-Power Three-Phase AC, and 22 kW Ultra-Fast Commercial. Built with a sleek wall- or pedestal-mounted housing, RFID card authentication, LED indicator ring, emergency stop button, dedicated service access panel, smart metering, app connectivity, and solar integration readiness.",
            "/images/power/ev-ac-commercial.jpg",
            new[] { "/images/power/ev-ac-commercial.jpg", "/images/power/real-ev-station.jpg", "/images/power/real-ev-plugging.jpg" },
            new[] { "Wall / Pedestal Mount", "OCPP 1.6J Smart Ready", "Solar Compatible" },
            new[] { "3.5 kW Basic Home", "7.4 kW Fast Home", "11 kW High-Power 3-Phase", "22 kW Commercial" },
            new[] { "Homes & Residential Societies", "Corporate Offices", "Shopping Malls", "Hotels & Workplaces" },
            new[]
            {
                "Four power ratings covering home overnight to commercial bays",
                "OCPP-enabled smart metering & remote CMS management",
                "RFID card reader authentication for controlled user access",
                "Integrated LED ring indicator & emergency stop button",
                "Dedicated service access panel for fast field maintenance",
                "Energy-efficient design ready for rooftop solar integration"
            },
            new Dictionary<string, string>
            {
                ["Model Ratings"] = "3.5 kW / 7.4 kW / 11 kW / 22 kW AC",
                ["Mounting Options"] = "Wall-Mounted or Pedestal-Mounted",
                ["Authentication"] = "RFID Card Reader + Mobile App",
                ["Protocol"] = "OCPP Enabled (Remote Diagnostics & Billing)",
                ["Hardware Features"] = "LED Status Ring, User Interface, Emergency Stop, Service Panel",
                ["Energy Integration"] = "Smart Metering & Solar Compatible",
                ["Certifications"] = "BIS & CE Certified OEM Hardware"
            },
            isFeatured: true);

        UpsertPowerProduct(
            "ev-charging-solutions", "PW-EV-DC30", "30 kW Compact DC Fast Charger", "E-FUEL / Pacard",
            "30 kW DC", "Compact Pedestal · CCS2", "BIS & CE · OCPP CMS",
            "Compact high-efficiency 30 kW DC fast charger built for urban commercial parking, hospitality, and fleet turnaround bays.",
            "Delivering high-voltage DC directly to the EV battery to bypass onboard chargers, the 30 kW Compact DC Fast Charger dramatically shortens dwell times compared to AC stations. Engineered for space-constrained commercial parking, car dealerships, hotels, and corporate depots with real-time station status, booking support, fleet management dashboards, and remote diagnostics.",
            "/images/power/ev-dc-30kw.jpg",
            new[] { "/images/power/ev-dc-30kw.jpg", "/images/power/ev-dc-fast-series.jpg" },
            new[] { "Compact Steel Pedestal", "CCS2 Connector", "Outdoor Rated" },
            new[] { "30 kW Single-Gun DC", "30 kW Wall / Pedestal Mount" },
            new[] { "Commercial Parking", "Car Dealerships", "Hotels & Retail", "Urban Fleet Depots" },
            new[]
            {
                "Rapid DC fast charging in a compact single-bay footprint",
                "Direct DC delivery bypasses slower onboard AC chargers",
                "Real-time station status, reservations & fleet analytics",
                "Weather-resistant outdoor enclosure with LED status bar",
                "OCPP cloud connectivity & remote fault diagnostics",
                "BIS & CE certified OEM construction"
            },
            new Dictionary<string, string>
            {
                ["Output Rating"] = "30 kW DC",
                ["Connector Standard"] = "CCS2 (CHAdeMO Optional)",
                ["Form Factor"] = "Compact Upright Pedestal",
                ["CMS Capabilities"] = "Real-Time Status, Pre-Booking, Fleet Ops & Revenue Reports",
                ["Protocol"] = "OCPP Compliant",
                ["Certifications"] = "BIS & CE Certified"
            });

        UpsertPowerProduct(
            "ev-charging-solutions", "PW-EV-DCF", "E-FUEL DC Fast Charger (30–320 kW Series)", "E-FUEL / Pacard",
            "30 / 60 / 120 / 240 / 320 kW", "Dual-Gun All-in-One · 10\" HMI", "CCS2 / CHAdeMO · 5m Cable",
            "All-in-one dual-gun DC fast charging stations up to 320 kW (modular up to 400 kW) for highways, PSU outlets, and fleets.",
            "Built for high-demand commercial hubs, highway rest stops, and public-sector charging stations, the E-FUEL DC Fast Charger lineup scales from 30 kW to 320 kW (and up to 400 kW modular all-in-one). Every station features a crisp 10-inch HMI touchscreen, RFID authentication, dual CCS2 / CHAdeMO connectors, 5-meter heavy-duty charging cables, door lock security, LED power/charging/error indicators, and emergency stop.",
            "/images/power/ev-dc-fast-series.jpg",
            new[] { "/images/power/ev-dc-fast-series.jpg", "/images/power/ev-ultra-fast-split.jpg", "/images/power/ev-dc-30kw.jpg" },
            new[] { "10-inch HMI Touchscreen", "5 m Heavy-Duty Cable", "Door Lock & Emergency Stop" },
            new[] { "60 kW DC Fast", "120 kW DC Fast", "240 kW DC Fast", "320 kW DC Fast", "40–400 kW Modular All-in-One" },
            new[] { "Highways", "Public Charging Hubs", "PSU Fuel Stations (IOCL/BPCL/HPCL)", "Commercial Fleets" },
            new[]
            {
                "Wide DC range: 30, 60, 120, 240, 320 kW & 40–400 kW modular",
                "10-inch Human Interaction Interface (HMI) touchscreen",
                "Dual CCS2 / CHAdeMO connector compatibility",
                "Integrated RFID reader, locked service door & emergency stop",
                "Power / error / charging status LED indicators & 5 m cable",
                "Government-approved vendor trusted by IOCL, BPCL, HPCL, AMC & GMB"
            },
            new Dictionary<string, string>
            {
                ["Power Range"] = "30 / 60 / 120 / 240 / 320 kW (up to 400 kW modular)",
                ["Connectors"] = "CCS2 / CHAdeMO",
                ["User Interface"] = "10-inch Touchscreen HMI + Power/Error/Charging LEDs",
                ["Cable Length"] = "5 Meters",
                ["Access & Security"] = "RFID Card Reader, Door Lock, Emergency Stop Button",
                ["Certifications"] = "BIS & CE Certified · OCPP Compliant",
                ["PSU Approvals"] = "IOCL, BPCL, HPCL, AMC, GMB"
            },
            isFeatured: true);

        UpsertPowerProduct(
            "ev-charging-solutions", "PW-EV-ULTRA", "Ultra-Fast Split DC Charger (360–800 kW)", "Pacard / E-FUEL",
            "360–800 kW DC", "Power Cabinet + Dispensers", "Dynamic Power Sharing",
            "Centralized modular power cabinets with slim remote dispensers delivering dynamic load sharing for highways and depots.",
            "Engineered for high-throughput highway corridors, electric bus depots, and flagship commercial plazas, the 360–800 kW Ultra-Fast Split architecture decouples power conversion cabinets from sleek kerbside dispensers. Intelligent dynamic power sharing automatically routes available kilowatts to whichever vehicles need them most—maximizing charger utilization and slashing fleet turnaround times.",
            "/images/power/ev-ultra-fast-split.jpg",
            new[] { "/images/power/ev-ultra-fast-split.jpg", "/images/power/ev-dispenser-1200kw.jpg", "/images/power/division-power-hero.jpg" },
            new[] { "Centralized Power Cabinet", "Slim Remote Dispensers", "Modular Dynamic Sharing" },
            new[] { "360 kW Split Hub", "480–640 kW Fleet Hub", "800 kW Highway Plaza" },
            new[] { "Expressways & Highways", "Electric Bus Depots", "Large Commercial Plazas", "Logistics Hubs" },
            new[]
            {
                "Scalable 360–800 kW centralized modular power architecture",
                "Sleek remote dispensers save valuable parking bay space",
                "Dynamic power sharing optimizes multi-vehicle charging",
                "Real-time CMS monitoring, reservations & fleet scheduling",
                "Solar & BESS microgrid integration ready",
                "Turnkey site planning, installation & AMC execution"
            },
            new Dictionary<string, string>
            {
                ["System Capacity"] = "360 – 800 kW DC",
                ["Architecture"] = "Centralized Power Cabinet + Multiple Remote Dispensers",
                ["Load Management"] = "Dynamic Intelligent Power Sharing",
                ["Design"] = "Modular Scalable Power Modules",
                ["Software"] = "OCPP CMS — Real-Time Status, Reservations & Fleet Ops",
                ["Target Infrastructure"] = "Highway Corridors, Bus Depots & Mega Charging Plazas"
            });

        UpsertPowerProduct(
            "ev-charging-solutions", "PW-EV-1200", "E-FUEL Power Dispenser 1200 kW", "E-FUEL",
            "1200 kW", "Fuel-Pump-Style Dispenser", "Highway & Heavy Fleet",
            "Flagship 1200 kW split power dispenser with an intuitive fuel-pump design built for expressways and heavy-duty fleets.",
            "Designed so drivers transitioning from petrol and diesel stations feel immediately at home, the E-FUEL Power Dispenser 1200 kW pairs sleek pump-style ergonomics with megawatt-class modular charging cabinets. Ideal for busy expressway service plazas, intercity electric coaches, and heavy commercial EV freight depots.",
            "/images/power/ev-dispenser-1200kw.jpg",
            new[] { "/images/power/ev-dispenser-1200kw.jpg", "/images/power/ev-ultra-fast-split.jpg" },
            new[] { "Fuel-Pump Ergonomics", "Retractable High-Power Cables", "Megawatt-Class System" },
            new[] { "1200 kW Split Dispenser System" },
            new[] { "Expressway Stations", "Heavy EV Trucks & Buses", "Commercial Fuel Plazas", "Fleet Terminals" },
            new[]
            {
                "Familiar, driver-friendly fuel-pump-style dispenser design",
                "Ultra-high 1200 kW modular power delivery capability",
                "Dual high-current charging cables for rapid turnaround",
                "Built for continuous commercial & expressway duty cycles",
                "Full OCPP CMS telemetry, billing & remote firmware control",
                "End-to-end POC customization, supply & AMC support"
            },
            new Dictionary<string, string>
            {
                ["Total Power Rating"] = "1200 kW (Split Architecture)",
                ["Dispenser Style"] = "Sleek Fuel-Pump-Inspired Ergonomic Tower",
                ["Target Deployments"] = "Commercial Plazas, Highways & Heavy Fleet Operations",
                ["Control & CMS"] = "Remote Monitoring, OTA Firmware, API & In-App Payments",
                ["OEM / Brand"] = "E-FUEL (Pacard Power)"
            });

        UpsertPowerProduct(
            "ev-charging-solutions", "PW-EV-BATT", "R&D: Battery-Based Mobile & 4-Gun Chargers", "E-FUEL",
            "Custom / Mobile", "Off-Grid / 4-Gun Simultaneous", "Peak-Demand Ready",
            "Next-generation EV charging solutions including simultaneous 4-gun stations and portable battery-based fast chargers.",
            "Developed through E-FUEL's 5-step POC engineering process (Requirement Analysis → Concept → Prototype → Testing & Validation → Refinement) and backed by a full white-label CMS & mobile app ecosystem (E-FUEL, Oaza, Urzza, chargeMOD, PlugEasy). Battery-based mobile chargers store energy to deliver high-power output at limited-grid or remote sites, while 4-gun stations optimize energy distribution for four vehicles simultaneously.",
            "/images/power/ev-mobile-battery-charger.jpg",
            new[] { "/images/power/ev-mobile-battery-charger.jpg", "/images/power/ev-dc-30kw.jpg" },
            new[] { "Wheeled Mobile Chassis", "4-Gun Simultaneous Hub", "White-Label CMS App" },
            new[] { "Battery-Based Mobile Fast Charger", "4-Gun Simultaneous Charger" },
            new[] { "Limited-Grid Sites", "Emergency EV Rescue", "Events & Remote Sites", "High-Traffic Hubs" },
            new[]
            {
                "Mobile battery-buffered charging where grid capacity is limited",
                "4-gun architecture charges four EVs simultaneously",
                "Integrated peak-demand load shaving & emergency backup",
                "5-step POC prototyping for custom client specifications",
                "Full remote CMS: OTA upgrades, gun lock/unlock, start/stop & logs",
                "8-step factory quality flow: Sourcing → Testing → Dispatch"
            },
            new Dictionary<string, string>
            {
                ["Product Variants"] = "Battery-Based Mobile Charger · 4-Gun Simultaneous Charger",
                ["CMS Platform Partners"] = "E-FUEL, Oaza, Urzza, chargeMOD, PlugEasy",
                ["Remote Controls (CMS)"] = "Restart, OTA Controller/PLC Upgrade, Logs, Parameter Sync, Gun Lock/Start/Stop",
                ["App Capabilities"] = "Driver Auth, Pre-Booking, Availability Tracker, In-App Payments, API",
                ["Engineering Process"] = "5-Step POC Validation & 8-Step Factory Assembly QA"
            });

        // ==================== C. UPS SYSTEMS (from pacardpower.in) ====================
        UpsertPowerProduct(
            "ups-systems", "PW-UPS-ENT", "Online & Modular UPS Systems", "ABB / Pacard",
            "Custom kVA Rating", "Single & 3-Phase Online", "Automatic Bypass · LCD",
            "High-reliability ABB and Pacard online and modular UPS systems safeguarding data centers, hospitals, and industrial loads.",
            "As an Authorized Partner for ABB, Pacard Power delivers end-to-end UPS solutions — load assessment, OEM supply, installation, commissioning, remote monitoring, and comprehensive AMC. Engineered to protect critical infrastructure against outages, voltage spikes, surges, and harmonic distortion with automatic bypass, intuitive LCD diagnostics, and seamless battery-bank or renewable energy compatibility.",
            "/images/power/ups-online-modular.jpg",
            new[] { "/images/power/ups-online-modular.jpg", "/images/power/real-ups-selection.jpg", "/images/services/ups-systems.jpg" },
            new[] { "ABB Authorized Partner", "Automatic Bypass", "Renewable Ready" },
            new[] { "Single-Phase Online UPS", "Three-Phase Industrial UPS", "Modular Scalable UPS" },
            new[] { "Data Centers", "Hospitals & Healthcare", "Industrial Plants", "Corporate Offices" },
            new[]
            {
                "Authorized Partner for ABB power protection systems",
                "Customized sizing & load assessment by expert engineers",
                "Protection against outages, surges, spikes & harmonic distortion",
                "Automatic bypass, LCD panel & remote diagnostics monitoring",
                "Seamless integration with battery banks & solar/renewable sources",
                "Pan-India on-ground service network with responsive AMC"
            },
            new Dictionary<string, string>
            {
                ["Authorized OEM"] = "ABB & Pacard Power",
                ["Topologies"] = "Single-Phase Online / Three-Phase Industrial / Modular UPS",
                ["Load Protection"] = "Blackouts, Voltage Spikes, Surges & Harmonic Distortion",
                ["Key Hardware"] = "Automatic Bypass, LCD Monitoring, Remote Diagnostics",
                ["Compatibility"] = "SMF/Tubular/LFP Battery Banks & Renewable Energy Sources",
                ["Trusted Clients"] = "Reliance, BSNL, Air Force, Zydus, Sabarmati Gas, AMC",
                ["Sizing & Catalog"] = "Contact us for exact ABB / Pacard kVA specification sheets"
            },
            isFeatured: true);

        // ==================== D. VOLTAGE STABILIZERS (from pacardpower.in — real photos, clean copy!) ====================
        UpsertPowerProduct(
            "voltage-stabilizers", "PW-STB-STD", "Standalone Voltage Stabilizer", "Pacard Power",
            "Single-Unit / Small Load", "Digital Control · Compact", "Thermal & Short-Circuit Guard",
            "Compact, easy-to-install digital voltage stabilizers protecting individual appliances, clinics, and retail equipment.",
            "Built for dependable point-of-use voltage protection across homes, retail shops, hospitals, clinics, and small offices. Integrated digital control circuitry, rapid voltage correction, and thermal/short-circuit protection prevent overheating, malfunction, and premature damage to air conditioners, refrigerators, and sensitive diagnostic equipment.",
            "/images/power/stabilizer-standalone.jpg",
            new[] { "/images/power/stabilizer-standalone.jpg", "/images/power/stabilizer-modular.jpg" },
            new[] { "Digital Precision Control", "Compact Enclosure", "Quick Correction" },
            new[] { "Single-Unit Standalone" },
            new[] { "Homes", "Retail Shops", "Hospitals & Clinics", "Small Offices" },
            new[]
            {
                "Compact, easy-to-install footprint for dedicated loads",
                "Precision digital voltage sensing & correction control",
                "Built-in thermal overload & short-circuit protection",
                "Prevents overheating & premature equipment malfunction",
                "Ideal for ACs, refrigeration & small medical/lab instruments",
                "Backed by Pacard Power maintenance & rapid support"
            },
            new Dictionary<string, string>
            {
                ["Stabilizer Type"] = "Standalone Voltage Stabilizer",
                ["Control Architecture"] = "Digital Control",
                ["Protections"] = "Thermal Protection, Short-Circuit & Over-Voltage Cutoff",
                ["Connected Loads"] = "ACs, Refrigerators, Retail & Small Lab Equipment",
                ["Target Environments"] = "Residential, Retail, Clinics & Small Offices"
            });

        UpsertPowerProduct(
            "voltage-stabilizers", "PW-STB-MOD", "Modular Voltage Stabilizer", "Pacard Power",
            "Medium-to-Large Scalable", "Redundant Hot-Serviceable", "Dynamic Load Sharing",
            "Scalable, redundant modular voltage regulation allowing capacity upgrades and servicing without downtime.",
            "Engineered for mission-critical facilities where uninterrupted power quality is non-negotiable — IT parks, commercial towers, manufacturing plants, and data centers. Interconnected stabilization modules share load dynamically, offer built-in redundancy, and can be added or serviced independently without shutting down the entire system.",
            "/images/power/stabilizer-modular.jpg",
            new[] { "/images/power/stabilizer-modular.jpg", "/images/power/stabilizer-standalone.jpg", "/images/power/stabilizer-active.jpg" },
            new[] { "Hot-Serviceable Modules", "Built-in Redundancy", "Scalable Frame" },
            new[] { "Modular Scalable Frame" },
            new[] { "IT Parks", "Commercial Buildings", "Manufacturing Units", "Data Centers" },
            new[]
            {
                "Expand or service modules without interrupting connected loads",
                "Interconnected architecture with intelligent load sharing",
                "Built-in redundancy eliminates single points of failure",
                "Smooth, continuous voltage correction for heavy infrastructure",
                "High overall uptime and reduced lifecycle service cost",
                "Backed by Pan-India AMC and technical engineering teams"
            },
            new Dictionary<string, string>
            {
                ["Stabilizer Type"] = "Modular Voltage Stabilizer",
                ["Architecture"] = "Interconnected Parallel Redundant Modules",
                ["Load Handling"] = "Dynamic Load Sharing & Easy Capacity Expansion",
                ["Maintenance"] = "Module-Level Servicing Without System Shutdown",
                ["Ideal Facilities"] = "IT Parks, Commercial Towers, Factories, Data Centers"
            });

        UpsertPowerProduct(
            "voltage-stabilizers", "PW-STB-ACT", "Active Voltage Stabilizer", "Pacard Power",
            "Ultra-Precise Output", "Microprocessor Real-Time", "High-Speed Correction",
            "Advanced microprocessor-controlled active voltage conditioner delivering instant correction for CNC, labs, and healthcare.",
            "Designed for volatile grid environments requiring ultra-precise, instantaneous voltage regulation. Advanced microprocessor control delivers real-time waveform correction with superior operating efficiency and minimal power loss — safeguarding sensitive precision assets in laboratories, broadcasting stations, CNC machining plants, and hospitals.",
            "/images/power/stabilizer-active.jpg",
            new[] { "/images/power/stabilizer-active.jpg", "/images/power/stabilizer-modular.jpg" },
            new[] { "Real-Time Correction", "Ultra-Low Power Loss", "Precision Output" },
            new[] { "Active Microprocessor Series" },
            new[] { "CNC Machinery", "Precision Laboratories", "Broadcasting Units", "Healthcare Systems" },
            new[]
            {
                "Instantaneous real-time microprocessor voltage correction",
                "Ultra-precise regulated output for unstable grid lines",
                "Superior electrical efficiency with minimal power loss",
                "Zero mechanical wear compared to conventional moving taps",
                "Protects sensitive CNC, medical imaging & broadcast gear",
                "Trusted across government & industrial installations"
            },
            new Dictionary<string, string>
            {
                ["Stabilizer Type"] = "Active Voltage Stabilizer / Conditioner",
                ["Control Technology"] = "High-Speed Microprocessor Real-Time Correction",
                ["Efficiency"] = "High Efficiency · Minimal Power Loss",
                ["Output Quality"] = "Ultra-Precise Stabilized Output",
                ["Critical Sectors"] = "Laboratories, Broadcasting, CNC Plants & Healthcare"
            });

        // ==================== E. INDUSTRIAL BATTERIES (from pacardpower.in) ====================
        UpsertPowerProduct(
            "industrial-batteries", "PW-BAT-IND", "Industrial & SMF Battery Systems", "HBL / Pacard",
            "Custom Capacity & Ah", "Sealed · Low Maintenance", "IoT Monitoring Ready",
            "Heavy-duty HBL & industrial battery banks engineered for harsh Indian climates, critical backup, and IoT monitoring.",
            "As an Authorized Partner for HBL, Pacard Power supplies, installs, and maintains industrial-grade battery systems built to survive extreme Indian operating conditions. Sealed, low-maintenance designs reduce replacement cycles and downtime, with custom capacity/form-factor configurations, rapid delivery lead times, renewable energy compatibility, and optional IoT-enabled battery health monitoring.",
            "/images/power/real-battery-room-wide.jpg",
            new[] { "/images/power/real-battery-room-wide.jpg", "/images/power/bess-bespoke.jpg" },
            new[] { "HBL Authorized Partner", "Sealed Low-Maintenance", "Harsh Climate Rated" },
            new[] { "SMF VRLA Battery Banks", "Custom Industrial Rack Systems", "Solar Storage Banks" },
            new[] { "Power Plants", "Industrial Backup", "Defence & Telecom", "Hospitals & Hotels" },
            new[]
            {
                "Authorized Partner for HBL industrial battery systems",
                "Engineered for harsh Indian heat & grid conditions",
                "Long service life with reduced replacement cycles",
                "Sealed, low-maintenance options for clean battery rooms",
                "Custom capacity & rack form factors with fast lead times",
                "Green-energy compatible & IoT-enabled monitoring ready"
            },
            new Dictionary<string, string>
            {
                ["Authorized OEM"] = "HBL & Leading Industrial Battery Brands",
                ["Form Factors"] = "Sealed SMF VRLA Blocks, Racks & Custom Banks",
                ["Environmental Design"] = "Built for Harsh Indian Climatic Conditions",
                ["Smart Capabilities"] = "IoT-Enabled Battery Monitoring & Renewable Compatible",
                ["Maintenance"] = "Sealed / Low-Maintenance Long-Life Design",
                ["Trusted Clients"] = "IOCL, Adani, Zydus, Asian Paints, Taj Hotels, Indian Navy"
            });

        // ==================== F. CABLE REEL MANAGEMENT (fixed copy from detail page!) ====================
        UpsertPowerProduct(
            "cable-reel-management", "PW-CRM-SYS", "Industrial Cable Reel Management Systems", "Pacard Power",
            "Manual to Motorized", "Fixed / Mobile Cart / Panel", "Heavy-Duty Industrial",
            "Complete cable handling systems simplifying storage, deployment, and retrieval of power, control, and communication cables.",
            "Purpose-built to prevent clutter, tangles, mechanical wear, and cable insulation damage across heavy-duty industrial sites. Configurations span manual reels, spring-driven reels, motorized drums, mobile reel carts, fixed-mounted racks, and automated systems with integrated control panels for both stationary plants and mobile field operations.",
            "/images/services/cable-reel-management.jpg",
            new[] { "/images/services/cable-reel-management.jpg", "/images/services/electrical-turnkey.jpg" },
            new[] { "Power & Control Cables", "Fixed or Mobile", "Automation Panel Ready" },
            new[] { "Manual Reels", "Spring-Driven Reels", "Motorized Reels", "Mobile Reel Carts", "Fixed-Mounted Systems" },
            new[] { "Construction Sites", "Power Plants", "Defence Units", "Large Manufacturing" },
            new[]
            {
                "Streamlines storage, deployment & safe cable retrieval",
                "Eliminates tangles, clutter, abrasion & premature cable wear",
                "Supports power, communication & industrial control cables",
                "Available in manual, spring-driven & motorized options",
                "Mobile reel carts & fixed-mounted installation builds",
                "Optional integrated control panels for large automation"
            },
            new Dictionary<string, string>
            {
                ["Drive Configurations"] = "Manual / Spring-Driven / Motorized",
                ["Mounting Options"] = "Mobile Reel Carts & Fixed-Mounted Systems",
                ["Cable Compatibility"] = "Power, Communication & Control Cables",
                ["Automation"] = "Optional Integrated Control Panels",
                ["Key Sectors"] = "Construction, Power Plants, Defence, Manufacturing"
            });

        // ==================== G. ELECTRICAL TURNKEY & TELECOM EPC ====================
        UpsertPowerProduct(
            "electrical-turnkey-epc", "PW-EPC-ELC", "Electrical Turnkey Solutions & AMC", "Pacard Power",
            "End-to-End EPC", "Design → Supply → Commission", "Pan-India AMC Support",
            "Single-partner turnkey electrical execution covering load design, sourcing, installation, testing, commissioning, and AMC.",
            "Eliminate multi-vendor coordination risk with Pacard Power's single-point turnkey EPC model. Our certified engineering teams handle customized load design, durable equipment procurement, on-site installation, comprehensive safety testing & commissioning, and long-term AMC support across 20+ Indian states — delivering 97% on-time completion, 98% system reliability, and 99% installation success rate.",
            "/images/services/electrical-turnkey.jpg",
            new[] { "/images/services/electrical-turnkey.jpg", "/images/power/epc-solar-inverter.jpg", "/images/power/division-power-hero.jpg" },
            new[] { "Single-Point Accountability", "Pan-India 20+ States", "99% Install Success" },
            new[] { "Customized Electrical Design", "Material & Equipment Supply", "Installation & Commissioning", "Annual Maintenance (AMC)" },
            new[] { "Industrial Factories", "Hospitality & Hotels", "PSU & Infrastructure", "Commercial Campuses" },
            new[]
            {
                "End-to-end single-partner project lifecycle management",
                "Customized electrical load design built for future scaling",
                "Certified technicians & site commissioning engineers",
                "Rigorous safety validation & performance testing pre-handover",
                "97% on-time completion & 98% system reliability record",
                "Responsive Pan-India AMC & preventive maintenance"
            },
            new Dictionary<string, string>
            {
                ["Lifecycle Scope"] = "Planning, Design, Procurement, Installation, Testing & AMC",
                ["Service Footprint"] = "Pan-India Operations Across 20+ States",
                ["Track Record"] = "30+ Years · 97% On-Time · 98% Reliability · 99% Success",
                ["Trusted Clients"] = "IOCL, BPCL, Adani, Zydus, Taj, Yokohama"
            });

        UpsertPowerProduct(
            "electrical-turnkey-epc", "PW-EPC-OFC", "Optical Fiber (OFC) & Telecom TI Turnkey", "Prem Electricals",
            "24×7 O&M + Turnkey", "OFC / MW / BTS / BSC / MSC", "Telecom Infrastructure",
            "Turnkey optical fiber laying, fusion splicing, 24×7 route O&M, and telecom MW/BTS/BSC/MSC installation & commissioning.",
            "Executed by Prem Electricals (part of the Pacard Group of Companies), this division delivers complete end-to-end Optical Fiber Cable (OFC) turnkey projects — route survey, BOQ preparation, RoW permissions, trenching/ducting/backfilling, aerial cabling, HDD, cable blowing/pulling, duct integrity testing, fusion splicing, fiber termination, and end-to-end link testing — alongside 24×7 patrol O&M and full telecom TI (MW hop alignment up to 3 m, BTS/BSC/MSC, rectifiers, DG sets).",
            "/images/power/epc-ofc-telecom.jpg",
            new[] { "/images/power/epc-ofc-telecom.jpg", "/images/services/electrical-turnkey.jpg" },
            new[] { "13-Step OFC Execution", "24×7 Route O&M", "Microwave up to 3 m" },
            new[] { "OFC Laying & Splicing", "24×7 Breakdown O&M", "MW / BTS / BSC / MSC TI" },
            new[] { "Telecom Operators", "Fiber Backbone Networks", "Utility Infrastructure", "Tower Companies" },
            new[]
            {
                "Complete 13-step optical fiber turnkey execution",
                "HDD, ducting, blowing, fusion splicing & end-to-end testing",
                "24×7 routine patrolling & breakdown restoration teams",
                "MW hop alignment (0.3 m to 3 m), RF swapping & BTS/BSC/MSC TI",
                "Indoor/outdoor rack, DDF, battery bank, rectifier & DG installs",
                "Backed by experienced T&M tooling & certified field crews"
            },
            new Dictionary<string, string>
            {
                ["Group Company"] = "Prem Electricals (Pacard Group of Companies)",
                ["OFC Turnkey Scope"] = "Route Survey, BOQ, RoW, Trenching, HDD, Blowing, Splicing, Termination & Link Test",
                ["Telecom TI Scope"] = "Rack/DDF, MW (up to 3 m), BTS, BSC, MSC, Battery, Rectifier, DG & RF Swap",
                ["O&M Support"] = "24×7 Routine & Breakdown Maintenance",
                ["Group Clients"] = "Torrent Power, Tata Indicomm, Indus Towers, Videocon Telecom, Pratap, vLink, Progility"
            });

        await db.SaveChangesAsync();
    }
}
