using System.Globalization;
using System.Text;
using DivyaTraders.Domain.Entities;

namespace DivyaTraders.Infrastructure.Services;

/// <summary>
/// Generates a visual, full-color PDF 1.4 digital showroom catalog on demand
/// with embedded JPEG tile imagery, category chapters, and technical specifications.
/// </summary>
public static class PdfCatalogGenerator
{
    private sealed record PdfImageResource(string Name, int Width, int Height, byte[] JpegBytes);

    public static byte[] BuildCatalogPdf(
        CatalogDocument doc,
        IReadOnlyList<Category> categories,
        IReadOnlyList<Product> products,
        string? webRoot = null,
        string? frontendPublicRoot = null,
        IReadOnlyList<PacardService>? services = null)
    {
        var imageRegistry = new Dictionary<string, PdfImageResource>(StringComparer.OrdinalIgnoreCase);
        var imageCounter = 0;

        string? RegisterImage(string? urlPath)
        {
            if (string.IsNullOrWhiteSpace(urlPath)) return null;
            var key = urlPath.Trim();
            if (imageRegistry.TryGetValue(key, out var existing)) return existing.Name;

            var bytes = ResolveJpegBytes(key, webRoot, frontendPublicRoot);
            if (bytes == null || !TryReadJpegSize(bytes, out var w, out var h))
            {
                return null;
            }

            imageCounter++;
            var resName = $"/Im{imageCounter}";
            imageRegistry[key] = new PdfImageResource(resName, w, h, bytes);
            return resName;
        }

        // Filter products when catalog targets a specific theme (Outdoor & Stone, PACARD & Trade, or All)
        var filteredProducts = FilterProductsForCatalog(doc, products);
        var countsByCat = filteredProducts.GroupBy(p => p.CategoryId).ToDictionary(g => g.Key, g => g.Count());
        var activeCategories = categories
            .Where(c => countsByCat.GetValueOrDefault(c.Id, 0) > 0)
            .OrderBy(c => c.DisplayOrder)
            .ToList();
        if (activeCategories.Count == 0) activeCategories = categories.ToList();

        var pagePlans = new List<(string Stream, List<string> UsedImages)>();

        // 1. Cover Page
        pagePlans.Add(BuildCoverPage(doc, activeCategories, countsByCat, filteredProducts.Count, RegisterImage));

        // 2. Optional PACARD Trade & Services Highlight Page
        if (services != null && services.Count > 0 &&
            (doc.CategoryTag.Contains("PACARD", StringComparison.OrdinalIgnoreCase) ||
             doc.CategoryTag.Contains("All", StringComparison.OrdinalIgnoreCase)))
        {
            pagePlans.Add(BuildPacardPage(doc, services, RegisterImage));
        }

        // 3. Category Chapters (6 visual tile cards per page: 2 columns x 3 rows)
        foreach (var cat in activeCategories)
        {
            var catProducts = filteredProducts
                .Where(p => p.CategoryId == cat.Id)
                .OrderBy(p => p.Id)
                .ToList();
            if (catProducts.Count == 0) continue;

            var chunks = catProducts.Chunk(6).ToList();
            for (int cIdx = 0; cIdx < chunks.Count; cIdx++)
            {
                pagePlans.Add(BuildCategoryProductsPage(
                    doc,
                    cat,
                    chunks[cIdx],
                    isChapterStart: cIdx == 0,
                    totalInCategory: catProducts.Count,
                    RegisterImage));
            }
        }

        // Fallback if there were no products at all
        if (pagePlans.Count == 1 && filteredProducts.Count > 0)
        {
            foreach (var chunk in filteredProducts.Chunk(6))
            {
                pagePlans.Add(BuildCategoryProductsPage(
                    doc,
                    activeCategories.FirstOrDefault(),
                    chunk,
                    isChapterStart: false,
                    totalInCategory: filteredProducts.Count,
                    RegisterImage));
            }
        }

        // Stamp final "Page X of N" footers on every page after page 1
        int totalPages = pagePlans.Count;
        for (int i = 1; i < totalPages; i++)
        {
            var (stream, imgs) = pagePlans[i];
            var footer = new StringBuilder(stream);
            footer.AppendLine("0.773 0.608 0.220 RG 0.8 w 44 36 m 568 36 l S");
            footer.AppendLine("BT");
            footer.AppendLine("0.42 0.45 0.50 rg /F1 8 Tf 44 22 Td (Divya Traders Architectural Porcelain & Digital Tile Showroom  |  showroom@divyatraders.com) Tj");
            var pageLabel = $"Page {i + 1} of {totalPages}";
            footer.AppendLine($"0.05 0.17 0.32 rg /F2 8.5 Tf {568 - pageLabel.Length * 4.5:F1} 22 Td ({EscapePdf(pageLabel)}) Tj");
            footer.AppendLine("ET");
            pagePlans[i] = (footer.ToString(), imgs);
        }

        return CompilePdf(pagePlans, imageRegistry.Values.ToList());
    }

    private static IReadOnlyList<Product> FilterProductsForCatalog(CatalogDocument doc, IReadOnlyList<Product> products)
    {
        var tag = doc.CategoryTag ?? "";
        if (tag.Contains("Outdoor", StringComparison.OrdinalIgnoreCase) ||
            tag.Contains("Stone", StringComparison.OrdinalIgnoreCase))
        {
            var outdoor = products.Where(p =>
                (p.Category?.Slug.Contains("stone", StringComparison.OrdinalIgnoreCase) ?? false) ||
                DivyaTraders.Application.Common.Helpers.JsonMappingHelper.ParseList(p.ApplicationsJson).Any(a =>
                    a.Equals("Garden", StringComparison.OrdinalIgnoreCase) ||
                    a.Equals("Terrace", StringComparison.OrdinalIgnoreCase)))
                .ToList();
            if (outdoor.Count > 0) return outdoor;
        }
        else if (tag.Contains("PACARD", StringComparison.OrdinalIgnoreCase) ||
                 tag.Contains("Trade", StringComparison.OrdinalIgnoreCase))
        {
            // Curate up to 12 signature slabs per category for the Trade Partner Edition
            var trade = products
                .GroupBy(p => p.CategoryId)
                .SelectMany(g => g.OrderByDescending(p => p.IsFeatured).ThenBy(p => p.Id).Take(12))
                .ToList();
            if (trade.Count > 0) return trade;
        }

        return products;
    }

    private static (string Stream, List<string> UsedImages) BuildCoverPage(
        CatalogDocument doc,
        List<Category> categories,
        Dictionary<int, int> countsByCat,
        int totalDesigns,
        Func<string?, string?> registerImage)
    {
        var sb = new StringBuilder();
        var used = new List<string>();

        // Full-bleed Navy cover background
        sb.AppendLine("0.031 0.102 0.200 rg 0 0 612 792 re f");
        // Gold top and left accent bars
        sb.AppendLine("0.773 0.608 0.220 rg 0 780 612 12 re f");
        sb.AppendLine("0.773 0.608 0.220 rg 0 0 12 792 re f");

        // Header brand block
        sb.AppendLine("BT");
        sb.AppendLine("0.843 0.706 0.361 rg /F2 10 Tf 48 746 Td (ARCHITECTURAL PORCELAIN & DIGITAL TILE SHOWROOM) Tj");
        sb.AppendLine("1 1 1 rg /F2 30 Tf 48 712 Td (DIVYA TRADERS) Tj");
        sb.AppendLine("ET");

        // Gold horizontal divider
        sb.AppendLine("0.773 0.608 0.220 rg 48 696 140 2.5 re f");

        // Catalog Title (wrapped cleanly)
        sb.AppendLine("BT");
        var titleLines = WrapText(doc.Title, 38).Take(2).ToList();
        float ty = 668f;
        foreach (var line in titleLines)
        {
            sb.AppendLine(FormattableString.Invariant($"1 1 1 rg /F2 21 Tf 48 {ty:F1} Td ({EscapePdf(line)}) Tj"));
            ty -= 26f;
        }
        sb.AppendLine(FormattableString.Invariant($"0.843 0.706 0.361 rg /F2 11 Tf 48 {ty - 4:F1} Td ({EscapePdf(doc.Edition)}  |  {EscapePdf(doc.CategoryTag)}  |  {totalDesigns} Tile Designs) Tj"));
        sb.AppendLine("ET");

        // Cover Hero Image framed in Gold
        var heroImg = registerImage(string.IsNullOrWhiteSpace(doc.CoverImageUrl) ? "/images/hero-marble-living.jpg" : doc.CoverImageUrl)
                      ?? registerImage("/images/hero-marble-living.jpg");
        if (heroImg != null)
        {
            used.Add(heroImg);
            sb.AppendLine("0.773 0.608 0.220 RG 1.5 w 48 412 516 196 re S");
            sb.AppendLine(FormattableString.Invariant($"q 512 0 0 192 50 414 cm {heroImg} Do Q"));
        }

        // Wrapped Catalog Intro Description
        sb.AppendLine("BT");
        var descLines = WrapText(doc.Description, 92).Take(3).ToList();
        float dy = 388f;
        foreach (var dline in descLines)
        {
            sb.AppendLine(FormattableString.Invariant($"0.82 0.85 0.90 rg /F1 9.5 Tf 48 {dy:F1} Td ({EscapePdf(dline)}) Tj"));
            dy -= 14f;
        }
        sb.AppendLine("0.843 0.706 0.361 rg /F2 11 Tf 48 338 Td (CURATED COLLECTIONS INCLUDED IN THIS EDITION) Tj");
        sb.AppendLine("ET");

        // 2-Column Collections Overview Cards (max 6)
        float colW = 250f;
        float rowH = 74f;
        for (int i = 0; i < Math.Min(6, categories.Count); i++)
        {
            var cat = categories[i];
            int col = i % 2;
            int row = i / 2;
            float x = 48f + col * (colW + 16f);
            float y = 252f - row * (rowH + 10f);

            sb.AppendLine(FormattableString.Invariant($"0.055 0.176 0.322 rg {x:F1} {y:F1} {colW:F1} {rowH:F1} re f"));
            sb.AppendLine(FormattableString.Invariant($"0.773 0.608 0.220 RG 0.6 w {x:F1} {y:F1} {colW:F1} {rowH:F1} re S"));

            var catThumb = registerImage(cat.ImageUrl);
            if (catThumb != null)
            {
                used.Add(catThumb);
                sb.AppendLine(FormattableString.Invariant($"q 56 0 0 56 {x + 8:F1} {y + 9:F1} cm {catThumb} Do Q"));
            }

            float tx = catThumb != null ? x + 72f : x + 10f;
            int cnt = countsByCat.GetValueOrDefault(cat.Id, 0);
            sb.AppendLine("BT");
            sb.AppendLine(FormattableString.Invariant($"1 1 1 rg /F2 10 Tf {tx:F1} {y + 52:F1} Td ({EscapePdf(Truncate(cat.Name, 26))}) Tj"));
            sb.AppendLine(FormattableString.Invariant($"0.843 0.706 0.361 rg /F2 8 Tf {tx:F1} {y + 39:F1} Td ({cnt} Architectural Designs) Tj"));
            var cDesc = WrapText(cat.Description, 34).Take(2).ToList();
            float cy = y + 25f;
            foreach (var l in cDesc)
            {
                sb.AppendLine(FormattableString.Invariant($"0.80 0.84 0.88 rg /F1 7.5 Tf {tx:F1} {cy:F1} Td ({EscapePdf(l)}) Tj"));
                cy -= 10f;
            }
            sb.AppendLine("ET");
        }

        // Cover bottom contact strip
        sb.AppendLine("0.055 0.176 0.322 rg 12 0 600 32 re f");
        sb.AppendLine("BT");
        sb.AppendLine("0.843 0.706 0.361 rg /F1 8 Tf 48 12 Td (Plot 42, Ceramic & Design Avenue, Ahmedabad 380015  |  +91 79 4800 2490  |  showroom@divyatraders.com) Tj");
        sb.AppendLine("ET");

        return (sb.ToString(), used);
    }

    private static (string Stream, List<string> UsedImages) BuildPacardPage(
        CatalogDocument doc,
        IReadOnlyList<PacardService> services,
        Func<string?, string?> registerImage)
    {
        var sb = new StringBuilder();
        var used = new List<string>();

        // Light warm stone page background
        sb.AppendLine("0.980 0.976 0.965 rg 0 0 612 792 re f");
        AppendPageHeader(sb, "PACARD Architectural & Trade Services", doc.Edition);

        sb.AppendLine("BT");
        sb.AppendLine("0.031 0.102 0.200 rg /F2 18 Tf 44 696 Td (Beyond Tiles: PACARD Advisory & Trade Operations) Tj");
        sb.AppendLine("0.35 0.38 0.43 rg /F1 9.5 Tf 44 678 Td (End-to-end BOQ specification, cut-sample fulfillment, waterjet profiling, and single-lot commercial traceability.) Tj");
        sb.AppendLine("ET");

        float y = 560f;
        foreach (var svc in services.Take(5))
        {
            sb.AppendLine(FormattableString.Invariant($"1 1 1 rg 44 {y:F1} 524 100 re f"));
            sb.AppendLine(FormattableString.Invariant($"0.87 0.85 0.81 RG 0.7 w 44 {y:F1} 524 100 re S"));
            sb.AppendLine(FormattableString.Invariant($"0.773 0.608 0.220 rg 44 {y:F1} 4 100 re f"));

            var thumb = registerImage(svc.ImageUrl);
            if (thumb != null)
            {
                used.Add(thumb);
                sb.AppendLine(FormattableString.Invariant($"q 96 0 0 80 56 {y + 10:F1} cm {thumb} Do Q"));
            }

            float tx = thumb != null ? 164f : 60f;
            sb.AppendLine("BT");
            sb.AppendLine(FormattableString.Invariant($"0.647 0.494 0.133 rg /F2 8 Tf {tx:F1} {y + 82:F1} Td ({EscapePdf(svc.ServiceCode)}  |  {EscapePdf(svc.ServiceType.ToUpperInvariant())}) Tj"));
            sb.AppendLine(FormattableString.Invariant($"0.031 0.102 0.200 rg /F2 11.5 Tf {tx:F1} {y + 66:F1} Td ({EscapePdf(Truncate(svc.Title, 58))}) Tj"));

            var lines = WrapText(svc.Summary, 74).Take(3).ToList();
            float ly = y + 48f;
            foreach (var l in lines)
            {
                sb.AppendLine(FormattableString.Invariant($"0.32 0.36 0.42 rg /F1 8.5 Tf {tx:F1} {ly:F1} Td ({EscapePdf(l)}) Tj"));
                ly -= 12f;
            }
            sb.AppendLine("ET");
            y -= 112f;
        }

        return (sb.ToString(), used);
    }

    private static (string Stream, List<string> UsedImages) BuildCategoryProductsPage(
        CatalogDocument doc,
        Category? category,
        Product[] chunk,
        bool isChapterStart,
        int totalInCategory,
        Func<string?, string?> registerImage)
    {
        var sb = new StringBuilder();
        var used = new List<string>();

        // Warm architectural stone page background
        sb.AppendLine("0.980 0.976 0.965 rg 0 0 612 792 re f");
        var catName = category?.Name ?? "Architectural Tile Directory";
        AppendPageHeader(sb, catName, doc.Edition);

        float gridTopY = 720f;
        if (isChapterStart && category != null)
        {
            // Category intro strip
            sb.AppendLine("0.953 0.945 0.925 rg 44 662 524 54 re f");
            sb.AppendLine("0.773 0.608 0.220 rg 44 662 4 54 re f");
            sb.AppendLine("BT");
            sb.AppendLine(FormattableString.Invariant($"0.031 0.102 0.200 rg /F2 13 Tf 56 697 Td ({EscapePdf(category.Name)}  ({totalInCategory} Designs)) Tj"));
            var catDescLines = WrapText(category.Description, 92).Take(2).ToList();
            float cdy = 682f;
            foreach (var l in catDescLines)
            {
                sb.AppendLine(FormattableString.Invariant($"0.35 0.38 0.43 rg /F1 8.5 Tf 56 {cdy:F1} Td ({EscapePdf(l)}) Tj"));
                cdy -= 11f;
            }
            sb.AppendLine("ET");
            gridTopY = 652f;
        }

        // 2 columns x 3 rows visual product cards
        float leftMargin = 44f;
        float colGap = 16f;
        float cardW = 254f;
        float usableH = gridTopY - 46f;
        float rowGap = 12f;
        float cardH = (usableH - rowGap * 2) / 3f; // ~202pt or ~218pt
        float imgH = Math.Min(110f, cardH * 0.52f);

        for (int i = 0; i < chunk.Length; i++)
        {
            var p = chunk[i];
            int col = i % 2;
            int row = i / 2;
            float x = leftMargin + col * (cardW + colGap);
            float y = gridTopY - (row + 1) * cardH - row * rowGap;

            // Card container
            sb.AppendLine(FormattableString.Invariant($"1 1 1 rg {x:F1} {y:F1} {cardW:F1} {cardH:F1} re f"));
            sb.AppendLine(FormattableString.Invariant($"0.87 0.85 0.81 RG 0.7 w {x:F1} {y:F1} {cardW:F1} {cardH:F1} re S"));

            // Embedded tile image
            float imgX = x + 6f;
            float imgY = y + cardH - imgH - 6f;
            float imgW = cardW - 12f;
            var imgRes = registerImage(p.PrimaryImageUrl) ?? registerImage("/images/tiles/marble-calacatta.jpg");
            if (imgRes != null)
            {
                used.Add(imgRes);
                sb.AppendLine(FormattableString.Invariant($"q {imgW:F1} 0 0 {imgH:F1} {imgX:F1} {imgY:F1} cm {imgRes} Do Q"));
            }
            else
            {
                sb.AppendLine(FormattableString.Invariant($"0.92 0.91 0.89 rg {imgX:F1} {imgY:F1} {imgW:F1} {imgH:F1} re f"));
            }

            // SKU badge overlay top-left of image
            sb.AppendLine(FormattableString.Invariant($"0.031 0.102 0.200 rg {imgX + 5:F1} {imgY + imgH - 19:F1} 66 14 re f"));
            sb.AppendLine("BT");
            sb.AppendLine(FormattableString.Invariant($"1 1 1 rg /F2 7.5 Tf {imgX + 9:F1} {imgY + imgH - 15:F1} Td ({EscapePdf(Truncate(p.ProductCode, 12))}) Tj"));
            sb.AppendLine("ET");

            // 360 badge top-right of image if enabled
            if (p.Show360View)
            {
                sb.AppendLine(FormattableString.Invariant($"0.773 0.608 0.220 rg {imgX + imgW - 36:F1} {imgY + imgH - 19:F1} 31 14 re f"));
                sb.AppendLine("BT");
                sb.AppendLine(FormattableString.Invariant($"0.031 0.102 0.200 rg /F2 7 Tf {imgX + imgW - 31:F1} {imgY + imgH - 15:F1} Td (360) Tj"));
                sb.AppendLine("ET");
            }

            // Product Typography below image
            float textTop = imgY - 14f;
            var nameLines = WrapText(p.Name, 36).Take(2).ToList();
            sb.AppendLine("BT");
            foreach (var nl in nameLines)
            {
                sb.AppendLine(FormattableString.Invariant($"0.031 0.102 0.200 rg /F2 10 Tf {x + 10:F1} {textTop:F1} Td ({EscapePdf(nl)}) Tj"));
                textTop -= 12f;
            }

            var finishes = string.Join(", ", DivyaTraders.Application.Common.Helpers.JsonMappingHelper.ParseList(p.FinishesJson));
            var apps = string.Join(", ", DivyaTraders.Application.Common.Helpers.JsonMappingHelper.ParseList(p.ApplicationsJson));
            var line1 = $"Size: {p.Dimensions}";
            var line2 = $"Thickness: {p.Thickness}  |  {p.CartonCoverage}";
            var line3 = string.IsNullOrWhiteSpace(finishes) ? "Finish: Porcelain" : $"Finish: {finishes}";
            var line4 = string.IsNullOrWhiteSpace(apps) ? "" : $"Zones: {apps}";

            sb.AppendLine(FormattableString.Invariant($"0.33 0.37 0.43 rg /F1 8 Tf {x + 10:F1} {textTop - 1:F1} Td ({EscapePdf(Truncate(line1, 46))}) Tj"));
            sb.AppendLine(FormattableString.Invariant($"0.33 0.37 0.43 rg /F1 7.5 Tf {x + 10:F1} {textTop - 12:F1} Td ({EscapePdf(Truncate(line2, 48))}) Tj"));
            sb.AppendLine(FormattableString.Invariant($"0.647 0.494 0.133 rg /F2 7.5 Tf {x + 10:F1} {textTop - 23:F1} Td ({EscapePdf(Truncate(line3, 46))}) Tj"));
            if (!string.IsNullOrEmpty(line4) && textTop - 34 > y + 6)
            {
                sb.AppendLine(FormattableString.Invariant($"0.42 0.46 0.52 rg /F1 7.5 Tf {x + 10:F1} {textTop - 34:F1} Td ({EscapePdf(Truncate(line4, 46))}) Tj"));
            }
            sb.AppendLine("ET");
        }

        return (sb.ToString(), used);
    }

    private static void AppendPageHeader(StringBuilder sb, string title, string edition)
    {
        sb.AppendLine("0.031 0.102 0.200 rg 0 738 612 54 re f");
        sb.AppendLine("0.773 0.608 0.220 rg 0 735 612 3 re f");
        sb.AppendLine("BT");
        sb.AppendLine("0.843 0.706 0.361 rg /F2 8 Tf 44 772 Td (DIVYA TRADERS DIGITAL SHOWROOM CATALOG) Tj");
        sb.AppendLine($"1 1 1 rg /F2 14 Tf 44 752 Td ({EscapePdf(Truncate(title, 44))}) Tj");
        var ed = Truncate(edition, 26);
        sb.AppendLine(FormattableString.Invariant($"0.843 0.706 0.361 rg /F2 8.5 Tf {568 - ed.Length * 4.5:F1} 754 Td ({EscapePdf(ed)}) Tj"));
        sb.AppendLine("ET");
    }

    private static byte[] CompilePdf(
        List<(string Stream, List<string> UsedImages)> pages,
        List<PdfImageResource> images)
    {
        // Object layout:
        // 1: Catalog
        // 2: Pages
        // 3: Font F1 (Helvetica)
        // 4: Font F2 (Helvetica-Bold)
        // 5..(5 + images.Count - 1): Image XObjects
        // Remaining pairs: Page + Content stream
        var imageObjNums = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        int nextObj = 5;
        foreach (var img in images)
        {
            imageObjNums[img.Name] = nextObj++;
        }

        int firstPageObj = nextObj;
        var kids = new StringBuilder();
        for (int i = 0; i < pages.Count; i++)
        {
            kids.Append($"{firstPageObj + i * 2} 0 R ");
        }

        using var ms = new MemoryStream();
        void WriteAscii(string s) => ms.Write(Encoding.ASCII.GetBytes(s));

        WriteAscii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
        var offsets = new List<long> { 0 };

        void WriteObj(int num, string body)
        {
            offsets.Add(ms.Position);
            WriteAscii($"{num} 0 obj\n{body}\nendobj\n");
        }

        WriteObj(1, "<< /Type /Catalog /Pages 2 0 R >>");
        WriteObj(2, $"<< /Type /Pages /Kids [ {kids}] /Count {pages.Count} >>");
        WriteObj(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
        WriteObj(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

        // Write Image XObjects (binary JPEG stream)
        foreach (var img in images)
        {
            int objNum = imageObjNums[img.Name];
            offsets.Add(ms.Position);
            WriteAscii($"{objNum} 0 obj\n<< /Type /XObject /Subtype /Image /Width {img.Width} /Height {img.Height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length {img.JpegBytes.Length} >>\nstream\n");
            ms.Write(img.JpegBytes, 0, img.JpegBytes.Length);
            WriteAscii("\nendstream\nendobj\n");
        }

        // Write Page + Content pairs
        for (int i = 0; i < pages.Count; i++)
        {
            int pageObjNum = firstPageObj + i * 2;
            int contentObjNum = pageObjNum + 1;
            var (stream, usedImgs) = pages[i];

            var xobjDict = new StringBuilder();
            foreach (var name in usedImgs.Distinct())
            {
                if (imageObjNums.TryGetValue(name, out var imgNum))
                {
                    xobjDict.Append($"{name} {imgNum} 0 R ");
                }
            }

            var xobjEntry = xobjDict.Length > 0 ? $" /XObject << {xobjDict}>>" : "";
            WriteObj(pageObjNum,
                $"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>{xobjEntry} >> /Contents {contentObjNum} 0 R >>");

            byte[] streamBytes = Encoding.ASCII.GetBytes(stream);
            WriteObj(contentObjNum, $"<< /Length {streamBytes.Length} >>\nstream\n{stream}\nendstream");
        }

        int totalObjs = offsets.Count - 1;
        long xrefPos = ms.Position;
        WriteAscii($"xref\n0 {totalObjs + 1}\n");
        WriteAscii("0000000000 65535 f \n");
        for (int i = 1; i <= totalObjs; i++)
        {
            WriteAscii($"{offsets[i]:D10} 00000 n \n");
        }
        WriteAscii($"trailer\n<< /Size {totalObjs + 1} /Root 1 0 R >>\nstartxref\n{xrefPos}\n%%EOF");
        return ms.ToArray();
    }

    private static byte[]? ResolveJpegBytes(string urlPath, string? webRoot, string? frontendPublicRoot)
    {
        var cleanRel = urlPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        var thumbRel = Path.ChangeExtension(cleanRel, ".jpg");

        var candidates = new List<string>();
        if (!string.IsNullOrWhiteSpace(webRoot))
        {
            candidates.Add(Path.Combine(webRoot, "catalog-thumbs", thumbRel));
            candidates.Add(Path.Combine(webRoot, cleanRel));
        }
        if (!string.IsNullOrWhiteSpace(frontendPublicRoot))
        {
            candidates.Add(Path.Combine(frontendPublicRoot, cleanRel));
        }
        // Relative fallback when running from bin/Debug/net8.0 or tests
        var baseDir = AppContext.BaseDirectory;
        candidates.Add(Path.GetFullPath(Path.Combine(baseDir, "wwwroot", "catalog-thumbs", thumbRel)));
        candidates.Add(Path.GetFullPath(Path.Combine(baseDir, "..", "..", "..", "..", "DivyaTraders.Api", "wwwroot", "catalog-thumbs", thumbRel)));

        foreach (var path in candidates)
        {
            if (File.Exists(path))
            {
                var ext = Path.GetExtension(path);
                if (ext.Equals(".jpg", StringComparison.OrdinalIgnoreCase) ||
                    ext.Equals(".jpeg", StringComparison.OrdinalIgnoreCase))
                {
                    return File.ReadAllBytes(path);
                }
            }
        }
        return null;
    }

    private static bool TryReadJpegSize(byte[] data, out int width, out int height)
    {
        width = 0;
        height = 0;
        if (data.Length < 4 || data[0] != 0xFF || data[1] != 0xD8) return false;

        int i = 2;
        while (i + 3 < data.Length)
        {
            if (data[i] != 0xFF)
            {
                i++;
                continue;
            }
            while (i < data.Length && data[i] == 0xFF) i++;
            if (i >= data.Length) break;

            byte marker = data[i++];
            if (marker is 0xD8 or 0xD9 or 0x00 or (>= 0xD0 and <= 0xD7)) continue;
            if (i + 1 >= data.Length) break;

            int segLen = (data[i] << 8) | data[i + 1];
            if (segLen < 2 || i + segLen > data.Length) break;

            if (marker is 0xC0 or 0xC1 or 0xC2 or 0xC3)
            {
                if (i + 6 < data.Length)
                {
                    height = (data[i + 3] << 8) | data[i + 4];
                    width = (data[i + 5] << 8) | data[i + 6];
                    return width > 0 && height > 0;
                }
                break;
            }
            i += segLen;
        }
        return false;
    }

    private static IEnumerable<string> WrapText(string? text, int maxCharsPerLine)
    {
        if (string.IsNullOrWhiteSpace(text)) yield break;
        var words = text.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var line = new StringBuilder();
        foreach (var word in words)
        {
            if (line.Length + word.Length + 1 > maxCharsPerLine && line.Length > 0)
            {
                yield return line.ToString();
                line.Clear();
            }
            if (line.Length > 0) line.Append(' ');
            line.Append(word);
        }
        if (line.Length > 0) yield return line.ToString();
    }

    private static string EscapePdf(string value)
    {
        var ascii = new string(value.Select(c => c is >= ' ' and <= '~' ? c : '-').ToArray());
        return ascii.Replace("\\", "\\\\").Replace("(", "\\(").Replace(")", "\\)");
    }

    private static string Truncate(string s, int max) =>
        s.Length <= max ? s : s[..(max - 3)] + "...";
}
