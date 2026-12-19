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
    int OutboxId,
    string RecipientEmail,
    string Subject,
    string BodyText,
    string JobType
);

public class EmailQueueService : IEmailQueueService
{
    private readonly Channel<EmailJob> _channel;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<EmailQueueService> _logger;

    public EmailQueueService(
        Channel<EmailJob> channel,
        IServiceScopeFactory scopeFactory,
        ILogger<EmailQueueService> logger)
    {
        _channel = channel;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    public async Task EnqueueAsync(string recipientEmail, string subject, string bodyText, string jobType, CancellationToken ct = default)
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var record = new EmailOutboxRecord
        {
            RecipientEmail = recipientEmail,
            Subject = subject,
            BodyText = bodyText,
            JobType = jobType,
            Status = "Queued",
            CreatedAtUtc = DateTime.UtcNow
        };
        db.EmailOutboxRecords.Add(record);
        await db.SaveChangesAsync(ct);

        await _channel.Writer.WriteAsync(new EmailJob(record.Id, recipientEmail, subject, bodyText, jobType), ct);
        _logger.LogInformation("Queued email job #{OutboxId} ({JobType}) to {Recipient}", record.Id, jobType, recipientEmail);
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
                using var scope = _scopeFactory.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                var record = await db.EmailOutboxRecords.FindAsync(new object[] { job.OutboxId }, stoppingToken);

                try
                {
                    var smtpHost = _config["Smtp:Host"];
                    if (!string.IsNullOrWhiteSpace(smtpHost))
                    {
                        var port = int.TryParse(_config["Smtp:Port"], out var p) ? p : 587;
                        var username = _config["Smtp:Username"];
                        var password = _config["Smtp:Password"];
                        var fromAddress = _config["Smtp:FromAddress"] ?? "no-reply@divyatraders.com";
                        var enableSsl = !bool.TryParse(_config["Smtp:EnableSsl"], out var ssl) || ssl;

                        using var client = new SmtpClient(smtpHost, port)
                        {
                            EnableSsl = enableSsl
                        };
                        if (!string.IsNullOrWhiteSpace(username))
                        {
                            client.Credentials = new NetworkCredential(username, password);
                        }

                        using var mail = new MailMessage(fromAddress, job.RecipientEmail, job.Subject, job.BodyText);
                        await client.SendMailAsync(mail, stoppingToken);

                        if (record != null)
                        {
                            record.Status = "Sent";
                            record.ProcessedAtUtc = DateTime.UtcNow;
                        }
                        _logger.LogInformation("Dispatched SMTP email #{OutboxId} to {Recipient}", job.OutboxId, job.RecipientEmail);
                    }
                    else
                    {
                        if (record != null)
                        {
                            record.Status = "LoggedOnly";
                            record.ProcessedAtUtc = DateTime.UtcNow;
                        }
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
                    _logger.LogError(ex, "Failed processing email job #{OutboxId}", job.OutboxId);
                    if (record != null)
                    {
                        record.Status = "Failed";
                        record.ErrorMessage = ex.Message[..Math.Min(ex.Message.Length, 480)];
                        record.ProcessedAtUtc = DateTime.UtcNow;
                    }
                }

                if (record != null)
                {
                    await db.SaveChangesAsync(stoppingToken);
                }
            }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            // Graceful shutdown
        }
    }
}
