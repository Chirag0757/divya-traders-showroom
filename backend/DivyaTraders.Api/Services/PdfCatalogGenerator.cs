using System.Text;
using DivyaTraders.Api.Models;

namespace DivyaTraders.Api.Services;

/// <summary>
/// Generates a standards-compliant PDF 1.4 digital showroom catalog on demand
/// using live database products and collections.
/// </summary>
public static class PdfCatalogGenerator
{
    public static byte[] BuildCatalogPdf(CatalogDocument doc, IReadOnlyList<Category> categories, IReadOnlyList<Product> products)
    {
        var pagesContent = new List<string>();

        // Cover / Title Page
        var cover = new StringBuilder();
        cover.AppendLine("BT");
        cover.AppendLine("/F2 26 Tf 56 750 Td (DIVYA TRADERS) Tj");
        cover.AppendLine("/F1 12 Tf 0 -24 Td (ARCHITECTURAL SURFACES & DIGITAL TILE SHOWROOM) Tj");
        cover.AppendLine($"/F2 18 Tf 0 -52 Td ({EscapePdf(doc.Title)}) Tj");
        cover.AppendLine($"/F1 11 Tf 0 -22 Td ({EscapePdf(doc.Edition)}  |  {EscapePdf(doc.CategoryTag)}) Tj");
        cover.AppendLine("/F1 10 Tf 0 -30 Td (Generated dynamically from the Divya Traders Digital Catalog System.) Tj");
        cover.AppendLine("/F2 13 Tf 0 -46 Td (Curated Collections Overview) Tj");
        var y = -22;
        foreach (var cat in categories.Take(8))
        {
            cover.AppendLine($"/F1 10 Tf 0 {y} Td (- {EscapePdf(cat.Name)}: {EscapePdf(Truncate(cat.Description, 78))}) Tj");
            y = -18;
        }
        cover.AppendLine("ET");
        pagesContent.Add(cover.ToString());

        // Product Specification Pages (up to 6 products per page)
        foreach (var chunk in products.Chunk(6))
        {
            var sb = new StringBuilder();
            sb.AppendLine("BT");
            sb.AppendLine("/F2 16 Tf 56 760 Td (DIVYA TRADERS - TECHNICAL PRODUCT DIRECTORY) Tj");
            sb.AppendLine("/F1 9 Tf 0 -16 Td (Precision Porcelain, Ceramic & Architectural Surface Specifications) Tj");
            var offset = -36;
            foreach (var p in chunk)
            {
                sb.AppendLine($"/F2 11 Tf 0 {offset} Td ({EscapePdf(p.Name)}  [{EscapePdf(p.ProductCode)}]) Tj");
                sb.AppendLine($"/F1 9 Tf 0 -14 Td (Size: {EscapePdf(p.Dimensions)} | Thickness: {EscapePdf(p.Thickness)} | Carton: {EscapePdf(p.CartonCoverage)}) Tj");
                sb.AppendLine($"/F1 9 Tf 0 -13 Td ({EscapePdf(Truncate(p.ShortDescription, 94))}) Tj");
                offset = -26;
            }
            sb.AppendLine("ET");
            pagesContent.Add(sb.ToString());
        }

        return CompilePdf(pagesContent);
    }

    private static byte[] CompilePdf(List<string> pageStreams)
    {
        // Object layout:
        // 1: Catalog
        // 2: Pages
        // 3: Font F1 (Helvetica)
        // 4: Font F2 (Helvetica-Bold)
        // 5..(5 + N*2 - 1): Page + Content pairs
        var objects = new List<string>();
        int pageCount = pageStreams.Count;
        var kids = new StringBuilder();
        for (int i = 0; i < pageCount; i++)
        {
            kids.Append($"{5 + i * 2} 0 R ");
        }

        objects.Add("<< /Type /Catalog /Pages 2 0 R >>");
        objects.Add($"<< /Type /Pages /Kids [ {kids}] /Count {pageCount} >>");
        objects.Add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
        objects.Add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

        for (int i = 0; i < pageCount; i++)
        {
            int contentObjNum = 5 + i * 2 + 1;
            string stream = pageStreams[i];
            byte[] streamBytes = Encoding.ASCII.GetBytes(stream);
            objects.Add($"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents {contentObjNum} 0 R >>");
            objects.Add($"<< /Length {streamBytes.Length} >>\nstream\n{stream}\nendstream");
        }

        using var ms = new MemoryStream();
        void WriteAscii(string s) => ms.Write(Encoding.ASCII.GetBytes(s));

        WriteAscii("%PDF-1.4\n");
        var offsets = new List<long> { 0 };
        for (int i = 0; i < objects.Count; i++)
        {
            offsets.Add(ms.Position);
            WriteAscii($"{i + 1} 0 obj\n{objects[i]}\nendobj\n");
        }

        long xrefPos = ms.Position;
        WriteAscii($"xref\n0 {objects.Count + 1}\n");
        WriteAscii("0000000000 65535 f \n");
        for (int i = 1; i <= objects.Count; i++)
        {
            WriteAscii($"{offsets[i]:D10} 00000 n \n");
        }
        WriteAscii($"trailer\n<< /Size {objects.Count + 1} /Root 1 0 R >>\nstartxref\n{xrefPos}\n%%EOF");
        return ms.ToArray();
    }

    private static string EscapePdf(string value)
    {
        var ascii = new string(value.Select(c => c is >= ' ' and <= '~' ? c : '-').ToArray());
        return ascii.Replace("\\", "\\\\").Replace("(", "\\(").Replace(")", "\\)");
    }

    private static string Truncate(string s, int max) =>
        s.Length <= max ? s : s[..(max - 3)] + "...";
}
