using System.Net;
using System.Net.Mail;
using System.Threading.Channels;
using DivyaTraders.Application.Interfaces.Services;
using DivyaTraders.Infrastructure.Persistence.Context;
using DivyaTraders.Domain.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace DivyaTraders.Infrastructure.Services;

public record EmailJob(
    string RecipientEmail,
    string Subject,
    string BodyText,
    string JobType,
    bool IsHtml = false
);

public class EmailQueueService : IEmailQueueService
{
    private readonly Channel<EmailJob> _channel;
    private readonly ILogger<EmailQueueService> _logger;

    public EmailQueueService(
        Channel<EmailJob> channel,
        ILogger<EmailQueueService> logger)
    {
        _channel = channel;
        _logger = logger;
    }

    public Task EnqueueAsync(string recipientEmail, string subject, string bodyText, string jobType, CancellationToken ct = default, bool isHtml = false)
    {
        var job = new EmailJob(recipientEmail, subject, bodyText, jobType, isHtml);
        if (!_channel.Writer.TryWrite(job))
        {
            return _channel.Writer.WriteAsync(job, ct).AsTask();
        }

        _logger.LogInformation("Queued email job ({JobType}) to {Recipient}", jobType, recipientEmail);
        return Task.CompletedTask;
    }
}

public class EmailWorkerService : BackgroundService
{
    private readonly Channel<EmailJob> _channel;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly IConfiguration _config;
    private readonly ILogger<EmailWorkerService> _logger;

    public EmailWorkerService(
        Channel<EmailJob> channel,
        IServiceScopeFactory scopeFactory,
        IConfiguration config,
        ILogger<EmailWorkerService> logger)
    {
        _channel = channel;
        _scopeFactory = scopeFactory;
        _config = config;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        try
        {
            await foreach (var job in _channel.Reader.ReadAllAsync(stoppingToken))
            {
                var createdAtUtc = DateTime.UtcNow;
                var status = "LoggedOnly";
                string? errorMessage = null;

                try
                {
                    var smtpHost = _config["Smtp:Host"];
                    var username = _config["Smtp:Username"];
                    var password = _config["Smtp:Password"];
                    var isGmail = !string.IsNullOrWhiteSpace(smtpHost) &&
                                  smtpHost.Contains("gmail.com", StringComparison.OrdinalIgnoreCase);
                    var smtpReady = !string.IsNullOrWhiteSpace(smtpHost) &&
                                    (!isGmail || (!string.IsNullOrWhiteSpace(username) && !string.IsNullOrWhiteSpace(password)));

                    if (smtpReady)
                    {
                        var port = int.TryParse(_config["Smtp:Port"], out var p) ? p : 587;
                        var configuredFrom = _config["Smtp:FromAddress"];
                        var fromAddress = !string.IsNullOrWhiteSpace(configuredFrom)
                            ? configuredFrom.Trim()
                            : !string.IsNullOrWhiteSpace(username)
                                ? username.Trim()
                                : "no-reply@divyatraders.com";
                        var fromDisplayName = _config["Smtp:FromDisplayName"] ?? "Divya Traders Showroom";
                        var enableSsl = !bool.TryParse(_config["Smtp:EnableSsl"], out var ssl) || ssl;

                        using var client = new SmtpClient(smtpHost!.Trim(), port)
                        {
                            EnableSsl = enableSsl,
                            DeliveryMethod = SmtpDeliveryMethod.Network,
                            UseDefaultCredentials = false
                        };
                        if (!string.IsNullOrWhiteSpace(username))
                        {
                            client.Credentials = new NetworkCredential(username.Trim(), password);
                        }

                        using var mail = new MailMessage
                        {
                            From = new MailAddress(fromAddress, fromDisplayName),
                            Subject = job.Subject,
                            Body = job.BodyText,
                            IsBodyHtml = job.IsHtml
                        };
                        mail.To.Add(new MailAddress(job.RecipientEmail));

                        await client.SendMailAsync(mail, stoppingToken);
                        status = "Sent";
                        _logger.LogInformation("Dispatched SMTP email ({JobType}) to {Recipient}", job.JobType, job.RecipientEmail);
                    }
                    else
                    {
                        status = "LoggedOnly";
                        _logger.LogInformation(
                            "=== EMAIL DISPATCH (LOCAL OUTBOX) ===\nTo: {Recipient}\nType: {JobType}\nSubject: {Subject}\n{Body}\n=====================================",
                            job.RecipientEmail, job.JobType, job.Subject, job.BodyText
                        );
                    }
                }
                catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
                {
                    throw;
                }
                catch (Exception ex)
                {
                    status = "Failed";
                    errorMessage = ex.Message[..Math.Min(ex.Message.Length, 480)];
                    _logger.LogError(ex, "Failed processing email job ({JobType}) to {Recipient}", job.JobType, job.RecipientEmail);
                }

                // Persist to EmailOutboxRecords after attempting delivery
                try
                {
                    using var scope = _scopeFactory.CreateScope();
                    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                    db.EmailOutboxRecords.Add(new EmailOutboxRecord
                    {
                        RecipientEmail = job.RecipientEmail,
                        Subject = job.Subject,
                        BodyText = job.BodyText,
                        JobType = job.JobType,
                        Status = status,
                        ErrorMessage = errorMessage,
                        CreatedAtUtc = createdAtUtc,
                        ProcessedAtUtc = DateTime.UtcNow
                    });
                    await db.SaveChangesAsync(stoppingToken);
                }
                catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
                {
                    throw;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed saving EmailOutboxRecord for ({JobType}) to {Recipient}", job.JobType, job.RecipientEmail);
                }
            }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            // Graceful shutdown
        }
    }
}
