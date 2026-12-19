using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

public class AdminOtpChallenge
{
    public int Id { get; set; }
    public int AdminUserId { get; set; }
    public AdminUser? AdminUser { get; set; }
    [Required, MaxLength(100)]
    public string ChallengeToken { get; set; } = string.Empty;
    [Required]
    public string OtpHash { get; set; } = string.Empty;
    [Required]
    public string OtpSalt { get; set; } = string.Empty;
    public DateTime ExpiresAtUtc { get; set; }
    public bool IsUsed { get; set; }
    public DateTime? UsedAtUtc { get; set; }
    public int AttemptCount { get; set; }
    public int MaxAttempts { get; set; } = 5;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    [MaxLength(64)]
    public string RequestIp { get; set; } = string.Empty;
}
