using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Inquiry;
using DivyaTraders.Application.DTOs.Responses.Inquiry;

namespace DivyaTraders.Application.Interfaces.Services;

public interface IInquiryService
{
    Task<PagedResponse<ProductInquiryResponse>> GetPagedProductInquiriesAsync(GetProductInquiriesRequest request, CancellationToken ct = default);
    Task<List<ProductInquiryResponse>> GetProductInquiriesAsync(string? status = null, CancellationToken ct = default);
    Task<InquiryCreatedResponse> CreateProductInquiryAsync(CreateProductInquiryRequest request, CancellationToken ct = default);
    Task<ProductInquiryResponse> UpdateProductInquiryStatusAsync(int id, UpdateStatusRequest request, CancellationToken ct = default);

    Task<PagedResponse<ContactRequestResponse>> GetPagedContactRequestsAsync(GetContactRequestsRequest request, CancellationToken ct = default);
    Task<List<ContactRequestResponse>> GetContactRequestsAsync(string? status = null, CancellationToken ct = default);
    Task<InquiryCreatedResponse> CreateContactRequestAsync(CreateContactRequest request, CancellationToken ct = default);
    Task<ContactRequestResponse> UpdateContactStatusAsync(int id, UpdateStatusRequest request, CancellationToken ct = default);
}
