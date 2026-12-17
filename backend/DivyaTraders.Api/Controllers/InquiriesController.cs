using DivyaTraders.Api.Data;
using DivyaTraders.Api.DTOs;
using DivyaTraders.Api.Models;
using DivyaTraders.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace DivyaTraders.Api.Controllers;

[ApiController]
[Route("api/inquiries")]
public class InquiriesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IEmailQueueService _emailQueue;
    private readonly IConfiguration _config;

    public InquiriesController(AppDbContext db, IEmailQueueService emailQueue, IConfiguration config)
    {
        _db = db;
        _emailQueue = emailQueue;
        _config = config;
    }

    [HttpPost("product")]
    public async Task<IActionResult> CreateProductInquiry([FromBody] ProductInquiryCreateRequest request)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        var product = await _db.Products
            .FirstOrDefaultAsync(p => p.Id == request.ProductId && p.IsActive);

        if (product == null)
        {
            return BadRequest(new { message = "Selected tile product is unavailable or inactive." });
        }

        var reference = $"INQ-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}";
        var inquiry = new ProductInquiry
        {
            ReferenceNumber = reference,
            ProductId = product.Id,
            ProductNameSnapshot = product.Name,
            ProductCodeSnapshot = product.ProductCode,
            InquiryType = string.IsNullOrWhiteSpace(request.InquiryType) ? "Enquire About This Tile" : request.InquiryType.Trim(),
            CustomerName = request.CustomerName.Trim(),
            CustomerEmail = request.CustomerEmail.Trim(),
            CustomerPhone = request.CustomerPhone.Trim(),
            CompanyName = request.CompanyName.Trim(),
            ProjectType = string.IsNullOrWhiteSpace(request.ProjectType) ? "Residential" : request.ProjectType.Trim(),
            EstimatedAreaSqFt = request.EstimatedAreaSqFt.Trim(),
            Message = request.Message.Trim(),
            Status = "New",
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        _db.ProductInquiries.Add(inquiry);
        await _db.SaveChangesAsync();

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
            "ProductInquiry"
        );

        return CreatedAtAction(nameof(CreateProductInquiry), new { id = inquiry.Id }, new
        {
            inquiry.Id,
            inquiry.ReferenceNumber,
            inquiry.Status,
            message = $"Thank you, {inquiry.CustomerName}. Your {inquiry.InquiryType.ToLowerInvariant()} ({inquiry.ReferenceNumber}) has been received."
        });
    }

    [HttpPost("contact")]
    public async Task<IActionResult> CreateContactRequest([FromBody] ContactRequestCreateRequest request)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        var reference = $"CNT-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}";
        var contact = new ContactRequest
        {
            ReferenceNumber = reference,
            Name = request.Name.Trim(),
            Email = request.Email.Trim(),
            Phone = request.Phone.Trim(),
            Company = request.Company.Trim(),
            Subject = request.Subject.Trim(),
            Message = request.Message.Trim(),
            Status = "New",
            CreatedAtUtc = DateTime.UtcNow,
            UpdatedAtUtc = DateTime.UtcNow
        };

        _db.ContactRequests.Add(contact);
        await _db.SaveChangesAsync();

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
            "ContactRequest"
        );

        return CreatedAtAction(nameof(CreateContactRequest), new { id = contact.Id }, new
        {
            contact.Id,
            contact.ReferenceNumber,
            contact.Status,
            message = $"Thank you, {contact.Name}. Our showroom team will respond shortly (Ref: {contact.ReferenceNumber})."
        });
    }
}
