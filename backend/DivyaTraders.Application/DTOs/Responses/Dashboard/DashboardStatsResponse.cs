namespace DivyaTraders.Application.DTOs.Responses.Dashboard;

public record DashboardStatsResponse(
    int TotalProducts,
    int ActiveProducts,
    int TotalCategories,
    int ActiveCategories,
    int TotalDivisions,
    int ActiveDivisions,
    int TotalProductInquiries,
    int NewProductInquiries,
    int TotalContactRequests,
    int NewContactRequests,
    List<MonthlyStatPoint> MonthlyInquiryStats,
    List<ProductChartPoint> InquiriesByProduct,
    List<TopProductPoint> TopInquiredProducts
);

public record MonthlyStatPoint(string Month, int ProductInquiries, int ContactRequests);
public record ProductChartPoint(string ProductName, string ProductCode, int Count);
public record TopProductPoint(int ProductId, string ProductName, string ProductCode, string CategoryName, int InquiryCount, int SampleRequests);
