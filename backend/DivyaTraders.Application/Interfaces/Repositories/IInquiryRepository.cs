using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Inquiry;

namespace DivyaTraders.Application.Interfaces.Repositories;

public interface IInquiryRepository
{
    Task<(List<ProductInquiry> Items, int TotalRecords)> GetPagedProductInquiriesAsync(GetProductInquiriesRequest request, CancellationToken ct = default);
    Task<List<ProductInquiry>> GetProductInquiriesAsync(string? status = null, CancellationToken ct = default);
    Task<ProductInquiry?> GetProductInquiryByIdAsync(int id, CancellationToken ct = default);
    Task<ProductInquiry> AddProductInquiryAsync(ProductInquiry inquiry, CancellationToken ct = default);
    Task UpdateProductInquiryAsync(ProductInquiry inquiry, CancellationToken ct = default);

    Task<(List<ContactRequest> Items, int TotalRecords)> GetPagedContactRequestsAsync(GetContactRequestsRequest request, CancellationToken ct = default);
    Task<List<ContactRequest>> GetContactRequestsAsync(string? status = null, CancellationToken ct = default);
    Task<ContactRequest?> GetContactRequestByIdAsync(int id, CancellationToken ct = default);
    Task<ContactRequest> AddContactRequestAsync(ContactRequest contact, CancellationToken ct = default);
    Task UpdateContactRequestAsync(ContactRequest contact, CancellationToken ct = default);
}
