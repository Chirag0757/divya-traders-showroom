using DivyaTraders.Domain.Entities;

namespace DivyaTraders.Application.Interfaces.Services;

public interface IPdfCatalogGenerator
{
    byte[] BuildCatalogPdf(
        CatalogDocument doc,
        List<Category> categories,
        List<Product> products,
        string webRootDir,
        string frontendPublicDir,
        List<PacardService> services);
}
