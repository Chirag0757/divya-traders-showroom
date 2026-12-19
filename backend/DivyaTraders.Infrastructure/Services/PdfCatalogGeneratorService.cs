using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Domain.Entities;

namespace DivyaTraders.Infrastructure.Services;

public class PdfCatalogGeneratorService : IPdfCatalogGenerator
{
    public byte[] BuildCatalogPdf(
        CatalogDocument doc,
        List<Category> categories,
        List<Product> products,
        string webRootDir,
        string frontendPublicDir,
        List<PacardService> services) =>
        PdfCatalogGenerator.BuildCatalogPdf(doc, categories, products, webRootDir, frontendPublicDir, services);
}
