using System.Net;
using System.Text;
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

        var (recipients, routingLabel) = InquiryEmailRouting.ResolveRecipients(
            inquiry.CustomerPhone,
            _config["Showroom:IndiaNotificationEmail"],
            _config["Showroom:InternationalNotificationEmail"]);
        var emailBody = BuildInquiryHtmlTable(
            "New Inquiry",
            new List<(string Label, string Value, bool IsEmail, bool PreserveLines)>
            {
                ("Source", $"Product Inquiry ({inquiry.InquiryType})", false, false),
                ("Reference", inquiry.ReferenceNumber, false, false),
                ("Tile", $"{inquiry.ProductNameSnapshot} ({inquiry.ProductCodeSnapshot})", false, false),
                ("Name", inquiry.CustomerName, false, false),
                ("Email", inquiry.CustomerEmail, true, false),
                ("Phone", inquiry.CustomerPhone, false, false),
                ("Company / Studio", inquiry.CompanyName, false, false),
                ("Project Type", inquiry.ProjectType, false, false),
                ("Estimated Area", inquiry.EstimatedAreaSqFt, false, false),
                ("Message", inquiry.Message, false, true),
                ("Received (UTC)", $"{inquiry.CreatedAtUtc:yyyy-MM-dd HH:mm:ss} UTC", false, false)
            });

        var emailSubject = $"New Product Inquiry: {inquiry.ProductNameSnapshot} ({inquiry.ReferenceNumber})";
        foreach (var recipient in recipients)
        {
            await _emailQueue.EnqueueAsync(
                recipient,
                emailSubject,
                emailBody,
                "ProductInquiry",
                ct,
                isHtml: true);
        }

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

        var (recipients, routingLabel) = InquiryEmailRouting.ResolveRecipients(
            contact.Phone,
            _config["Showroom:IndiaNotificationEmail"],
            _config["Showroom:InternationalNotificationEmail"]);
        var emailBody = BuildInquiryHtmlTable(
            "New Inquiry",
            new List<(string Label, string Value, bool IsEmail, bool PreserveLines)>
            {
                ("Source", "Contact Us", false, false),
                ("Reference", contact.ReferenceNumber, false, false),
                ("Region", routingLabel, false, false),
                ("Name", contact.Name, false, false),
                ("Email", contact.Email, true, false),
                ("Phone", contact.Phone, false, false),
                ("Company", contact.Company, false, false),
                ("Subject", contact.Subject, false, false),
                ("Message", contact.Message, false, true),
                ("Received (UTC)", $"{contact.CreatedAtUtc:yyyy-MM-dd HH:mm:ss} UTC", false, false)
            });

        var emailSubject = $"New Website Inquiry: {contact.Subject} ({contact.ReferenceNumber})";
        foreach (var recipient in recipients)
        {
            await _emailQueue.EnqueueAsync(
                recipient,
                emailSubject,
                emailBody,
                "ContactRequest",
                ct,
                isHtml: true);
        }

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

    private static string BuildInquiryHtmlTable(
        string heading,
        IEnumerable<(string Label, string Value, bool IsEmail, bool PreserveLines)> rows)
    {
        var sb = new StringBuilder();
        sb.Append("""
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            </head>
            <body style="margin:0;padding:16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.45;">
            """);
        sb.Append($"<h2 style=\"margin:0 0 16px 0;font-size:24px;font-weight:700;color:#0E86D4;\">{WebUtility.HtmlEncode(heading)}</h2>");
        sb.Append("<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" style=\"width:100%;max-width:600px;border-collapse:collapse;border:1px solid #cbd5e1;\">");

        foreach (var (label, value, isEmail, preserveLines) in rows)
        {
            if (string.IsNullOrWhiteSpace(value))
                continue;

            var encodedLabel = WebUtility.HtmlEncode(label);
            var encodedValue = WebUtility.HtmlEncode(value.Trim());
            if (preserveLines)
            {
                encodedValue = encodedValue.Replace("\r\n", "<br />").Replace("\n", "<br />");
            }

            var valueHtml = isEmail
                ? $"<a href=\"mailto:{encodedValue}\" style=\"color:#1a73e8;text-decoration:underline;\">{encodedValue}</a>"
                : encodedValue;

            sb.Append("<tr>");
            sb.Append($"<th scope=\"row\" style=\"text-align:left;vertical-align:top;padding:10px 12px;border:1px solid #cbd5e1;font-weight:700;width:32%;\">{encodedLabel}</th>");
            sb.Append($"<td style=\"text-align:left;vertical-align:top;padding:10px 12px;border:1px solid #cbd5e1;\">{valueHtml}</td>");
            sb.Append("</tr>");
        }

        sb.Append("</table></body></html>");
        return sb.ToString();
    }
}
