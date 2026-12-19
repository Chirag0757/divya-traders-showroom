using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Application.DTOs.Requests.Inquiry;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Infrastructure.Persistence.Repositories;

public class InquiryRepository : IInquiryRepository
{
    private readonly ApplicationDbContext _context;

    public InquiryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<(List<ProductInquiry> Items, int TotalRecords)> GetPagedProductInquiriesAsync(GetProductInquiriesRequest request, CancellationToken ct = default)
    {
        var query = _context.ProductInquiries.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Status))
            query = query.Where(i => i.Status == request.Status);

        if (request.ProductId.HasValue)
            query = query.Where(i => i.ProductId == request.ProductId.Value);

        if (request.FromDate.HasValue)
            query = query.Where(i => i.CreatedAtUtc >= request.FromDate.Value);

        if (request.ToDate.HasValue)
            query = query.Where(i => i.CreatedAtUtc <= request.ToDate.Value);

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(i =>
                i.ReferenceNumber.Contains(term) ||
                i.CustomerName.Contains(term) ||
                i.CustomerEmail.Contains(term) ||
                i.ProductNameSnapshot.Contains(term) ||
                i.ProductCodeSnapshot.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);

        var isDesc = !string.Equals(request.SortDirection, "ASC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "customername" => isDesc ? query.OrderByDescending(i => i.CustomerName).ThenBy(i => i.Id) : query.OrderBy(i => i.CustomerName).ThenBy(i => i.Id),
            "referencenumber" => isDesc ? query.OrderByDescending(i => i.ReferenceNumber).ThenBy(i => i.Id) : query.OrderBy(i => i.ReferenceNumber).ThenBy(i => i.Id),
            "status" => isDesc ? query.OrderByDescending(i => i.Status).ThenBy(i => i.Id) : query.OrderBy(i => i.Status).ThenBy(i => i.Id),
            "productnamesnapshot" => isDesc ? query.OrderByDescending(i => i.ProductNameSnapshot).ThenBy(i => i.Id) : query.OrderBy(i => i.ProductNameSnapshot).ThenBy(i => i.Id),
            _ => isDesc ? query.OrderByDescending(i => i.CreatedAtUtc).ThenBy(i => i.Id) : query.OrderBy(i => i.CreatedAtUtc).ThenBy(i => i.Id)
        };

        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return (items, totalRecords);
    }

    public Task<List<ProductInquiry>> GetProductInquiriesAsync(string? status = null, CancellationToken ct = default)
    {
        var query = _context.ProductInquiries.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(i => i.Status == status);
        return query.OrderByDescending(i => i.CreatedAtUtc).ToListAsync(ct);
    }

    public Task<ProductInquiry?> GetProductInquiryByIdAsync(int id, CancellationToken ct = default) =>
        _context.ProductInquiries.FirstOrDefaultAsync(i => i.Id == id, ct);

    public async Task<ProductInquiry> AddProductInquiryAsync(ProductInquiry inquiry, CancellationToken ct = default)
    {
        _context.ProductInquiries.Add(inquiry);
        await _context.SaveChangesAsync(ct);
        return inquiry;
    }

    public async Task UpdateProductInquiryAsync(ProductInquiry inquiry, CancellationToken ct = default)
    {
        _context.ProductInquiries.Update(inquiry);
        await _context.SaveChangesAsync(ct);
    }

    public async Task<(List<ContactRequest> Items, int TotalRecords)> GetPagedContactRequestsAsync(GetContactRequestsRequest request, CancellationToken ct = default)
    {
        var query = _context.ContactRequests.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Status))
            query = query.Where(c => c.Status == request.Status);

        if (request.FromDate.HasValue)
            query = query.Where(c => c.CreatedAtUtc >= request.FromDate.Value);

        if (request.ToDate.HasValue)
            query = query.Where(c => c.CreatedAtUtc <= request.ToDate.Value);

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var term = request.Search.Trim();
            query = query.Where(c =>
                c.ReferenceNumber.Contains(term) ||
                c.Name.Contains(term) ||
                c.Email.Contains(term) ||
                c.Subject.Contains(term));
        }

        var totalRecords = await query.CountAsync(ct);

        var isDesc = !string.Equals(request.SortDirection, "ASC", StringComparison.OrdinalIgnoreCase);
        query = (request.SortBy?.Trim().ToLowerInvariant()) switch
        {
            "name" => isDesc ? query.OrderByDescending(c => c.Name).ThenBy(c => c.Id) : query.OrderBy(c => c.Name).ThenBy(c => c.Id),
            "subject" => isDesc ? query.OrderByDescending(c => c.Subject).ThenBy(c => c.Id) : query.OrderBy(c => c.Subject).ThenBy(c => c.Id),
            "status" => isDesc ? query.OrderByDescending(c => c.Status).ThenBy(c => c.Id) : query.OrderBy(c => c.Status).ThenBy(c => c.Id),
            "referencenumber" => isDesc ? query.OrderByDescending(c => c.ReferenceNumber).ThenBy(c => c.Id) : query.OrderBy(c => c.ReferenceNumber).ThenBy(c => c.Id),
            _ => isDesc ? query.OrderByDescending(c => c.CreatedAtUtc).ThenBy(c => c.Id) : query.OrderBy(c => c.CreatedAtUtc).ThenBy(c => c.Id)
        };

        var items = await query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToListAsync(ct);

        return (items, totalRecords);
    }

    public Task<List<ContactRequest>> GetContactRequestsAsync(string? status = null, CancellationToken ct = default)
    {
        var query = _context.ContactRequests.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(c => c.Status == status);
        return query.OrderByDescending(c => c.CreatedAtUtc).ToListAsync(ct);
    }

    public Task<ContactRequest?> GetContactRequestByIdAsync(int id, CancellationToken ct = default) =>
        _context.ContactRequests.FirstOrDefaultAsync(c => c.Id == id, ct);

    public async Task<ContactRequest> AddContactRequestAsync(ContactRequest contact, CancellationToken ct = default)
    {
        _context.ContactRequests.Add(contact);
        await _context.SaveChangesAsync(ct);
        return contact;
    }

    public async Task UpdateContactRequestAsync(ContactRequest contact, CancellationToken ct = default)
    {
        _context.ContactRequests.Update(contact);
        await _context.SaveChangesAsync(ct);
    }
}
