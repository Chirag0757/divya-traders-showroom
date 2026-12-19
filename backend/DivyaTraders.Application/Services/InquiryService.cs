using AutoMapper;
using DivyaTraders.Application.Common.Exceptions;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Application.Interfaces.Repositories;
using DivyaTraders.Domain.Constants;
using DivyaTraders.Domain.Entities;
using DivyaTraders.Domain.Enums;
using DivyaTraders.Application.Common;
using DivyaTraders.Application.DTOs.Requests.Inquiry;
using DivyaTraders.Application.DTOs.Responses.Inquiry;
using Microsoft.Extensions.Configuration;

namespace DivyaTraders.Application.Services;

public class InquiryService : IInquiryService
{
    private readonly IInquiryRepository _inquiryRepository;
    private readonly IProductRepository _productRepository;
    private readonly IEmailQueueService _emailQueue;
    private readonly IConfiguration _config;
    private readonly IMapper _mapper;
    private readonly ICacheService _cache;

    public InquiryService(
        IInquiryRepository inquiryRepository,
        IProductRepository productRepository,
        IEmailQueueService emailQueue,
        IConfiguration config,
        IMapper mapper,
        ICacheService cache)
    {
        _inquiryRepository = inquiryRepository;
        _productRepository = productRepository;
        _emailQueue = emailQueue;
        _config = config;
        _mapper = mapper;
        _cache = cache;
    }

    public async Task<PagedResponse<ProductInquiryResponse>> GetPagedProductInquiriesAsync(GetProductInquiriesRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _inquiryRepository.GetPagedProductInquiriesAsync(request, ct);
        return PagedResponse<ProductInquiryResponse>.Create(_mapper.Map<List<ProductInquiryResponse>>(items), totalRecords, request.PageNumber, request.PageSize);
    }

    public async Task<List<ProductInquiryResponse>> GetProductInquiriesAsync(string? status = null, CancellationToken ct = default)
    {
        var items = await _inquiryRepository.GetProductInquiriesAsync(status, ct);
        return _mapper.Map<List<ProductInquiryResponse>>(items);
    }

    public async Task<InquiryCreatedResponse> CreateProductInquiryAsync(CreateProductInquiryRequest request, CancellationToken ct = default)
    {
        var product = await _productRepository.GetByIdAsync(request.ProductId, includeCategory: false, ct);
        if (product == null || !product.IsActive)
            throw new BusinessValidationException("Selected tile product is unavailable or inactive.");

        var reference = $"INQ-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}";
        var inquiry = _mapper.Map<ProductInquiry>(request);
        inquiry.ReferenceNumber = reference;
        inquiry.ProductNameSnapshot = product.Name;
        inquiry.ProductCodeSnapshot = product.ProductCode;
        inquiry.InquiryType = string.IsNullOrWhiteSpace(request.InquiryType) ? "Enquire About This Tile" : request.InquiryType.Trim();
        inquiry.CustomerName = request.CustomerName.Trim();
        inquiry.CustomerEmail = request.CustomerEmail.Trim();
        inquiry.CustomerPhone = (request.CustomerPhone ?? string.Empty).Trim();
        inquiry.CompanyName = (request.CompanyName ?? string.Empty).Trim();
        inquiry.ProjectType = string.IsNullOrWhiteSpace(request.ProjectType) ? "Residential" : request.ProjectType.Trim();
        inquiry.EstimatedAreaSqFt = (request.EstimatedAreaSqFt ?? string.Empty).Trim();
        inquiry.Message = (request.Message ?? string.Empty).Trim();
        inquiry.Status = InquiryStatuses.New;
        inquiry.CreatedAtUtc = DateTime.UtcNow;
        inquiry.UpdatedAtUtc = DateTime.UtcNow;

        await _inquiryRepository.AddProductInquiryAsync(inquiry, ct);
        await _cache.RemoveAsync(CacheKeys.DashboardStats, ct);

        var adminEmail = _config["Showroom:AdminNotificationEmail"] ?? "admin@divyatraders.com";
        var emailBody = $"""
            New Divya Traders Product Inquiry ({inquiry.ReferenceNumber})
            ==============================================================
            Type: {inquiry.InquiryType}
            Tile: {inquiry.ProductNameSnapshot} ({inquiry.ProductCodeSnapshot})
            Customer: {inquiry.CustomerName} ({inquiry.CustomerEmail})
            Phone: {inquiry.CustomerPhone}
            Company / Studio: {inquiry.CompanyName}
            Project Type: {inquiry.ProjectType} | Estimated Area: {inquiry.EstimatedAreaSqFt}

            Message:
            {inquiry.Message}
            """;

        await _emailQueue.EnqueueAsync(
            adminEmail,
            $"[{inquiry.InquiryType}] {inquiry.ProductNameSnapshot} ({inquiry.ReferenceNumber})",
            emailBody,
            "ProductInquiry",
            ct);

        return new InquiryCreatedResponse
        {
            Id = inquiry.Id,
            ReferenceNumber = inquiry.ReferenceNumber,
            Status = inquiry.Status,
            Message = $"Thank you, {inquiry.CustomerName}. Your {inquiry.InquiryType.ToLowerInvariant()} ({inquiry.ReferenceNumber}) has been received."
        };
    }

    public async Task<ProductInquiryResponse> UpdateProductInquiryStatusAsync(int id, UpdateStatusRequest request, CancellationToken ct = default)
    {
        if (!InquiryStatuses.Allowed.Contains(request.Status))
            throw new BusinessValidationException($"Status must be one of: {string.Join(", ", InquiryStatuses.Allowed)}");

        var inquiry = await _inquiryRepository.GetProductInquiryByIdAsync(id, ct)
            ?? throw new NotFoundException("Product inquiry not found.");

        inquiry.Status = request.Status;
        if (request.AdminNotes != null) inquiry.AdminNotes = request.AdminNotes.Trim();
        inquiry.UpdatedAtUtc = DateTime.UtcNow;

        await _inquiryRepository.UpdateProductInquiryAsync(inquiry, ct);
        await _cache.RemoveAsync(CacheKeys.DashboardStats, ct);
        return _mapper.Map<ProductInquiryResponse>(inquiry);
    }

    public async Task<PagedResponse<ContactRequestResponse>> GetPagedContactRequestsAsync(GetContactRequestsRequest request, CancellationToken ct = default)
    {
        var (items, totalRecords) = await _inquiryRepository.GetPagedContactRequestsAsync(request, ct);
        return PagedResponse<ContactRequestResponse>.Create(_mapper.Map<List<ContactRequestResponse>>(items), totalRecords, request.PageNumber, request.PageSize);
    }

    public async Task<List<ContactRequestResponse>> GetContactRequestsAsync(string? status = null, CancellationToken ct = default)
    {
        var items = await _inquiryRepository.GetContactRequestsAsync(status, ct);
        return _mapper.Map<List<ContactRequestResponse>>(items);
    }

    public async Task<InquiryCreatedResponse> CreateContactRequestAsync(CreateContactRequest request, CancellationToken ct = default)
    {
        var reference = $"CNT-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}";
        var contact = _mapper.Map<ContactRequest>(request);
        contact.ReferenceNumber = reference;
        contact.Name = request.Name.Trim();
        contact.Email = request.Email.Trim();
        contact.Phone = (request.Phone ?? string.Empty).Trim();
        contact.Company = (request.Company ?? string.Empty).Trim();
        contact.Subject = request.Subject.Trim();
        contact.Message = request.Message.Trim();
        contact.Status = ContactStatuses.New;
        contact.CreatedAtUtc = DateTime.UtcNow;
        contact.UpdatedAtUtc = DateTime.UtcNow;

        await _inquiryRepository.AddContactRequestAsync(contact, ct);
        await _cache.RemoveAsync(CacheKeys.DashboardStats, ct);

        var adminEmail = _config["Showroom:AdminNotificationEmail"] ?? "admin@divyatraders.com";
        var emailBody = $"""
            New Divya Traders Contact Request ({contact.ReferenceNumber})
            ============================================================
            From: {contact.Name} ({contact.Email})
            Phone: {contact.Phone}
            Company: {contact.Company}
            Subject: {contact.Subject}

            Message:
            {contact.Message}
            """;

        await _emailQueue.EnqueueAsync(
            adminEmail,
            $"[Showroom Contact] {contact.Subject} ({contact.ReferenceNumber})",
            emailBody,
            "ContactRequest",
            ct);

        return new InquiryCreatedResponse
        {
            Id = contact.Id,
            ReferenceNumber = contact.ReferenceNumber,
            Status = contact.Status,
            Message = $"Thank you, {contact.Name}. Our showroom team will respond shortly (Ref: {contact.ReferenceNumber})."
        };
    }

    public async Task<ContactRequestResponse> UpdateContactStatusAsync(int id, UpdateStatusRequest request, CancellationToken ct = default)
    {
        if (!ContactStatuses.Allowed.Contains(request.Status))
            throw new BusinessValidationException($"Status must be one of: {string.Join(", ", ContactStatuses.Allowed)}");

        var contact = await _inquiryRepository.GetContactRequestByIdAsync(id, ct)
            ?? throw new NotFoundException("Contact request not found.");

        contact.Status = request.Status;
        if (request.AdminNotes != null) contact.AdminNotes = request.AdminNotes.Trim();
        contact.UpdatedAtUtc = DateTime.UtcNow;

        await _inquiryRepository.UpdateContactRequestAsync(contact, ct);
        await _cache.RemoveAsync(CacheKeys.DashboardStats, ct);
        return _mapper.Map<ContactRequestResponse>(contact);
    }
}
