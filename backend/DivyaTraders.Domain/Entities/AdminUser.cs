using System.ComponentModel.DataAnnotations;

namespace DivyaTraders.Domain.Entities;

public class AdminUser
{
    public int Id { get; set; }
    [Required, MaxLength(160)]
    public string Email { get; set; } = string.Empty;
    [Required, MaxLength(120)]
    public string FullName { get; set; } = string.Empty;
    [Required]
    public string PasswordHash { get; set; } = string.Empty;
    [Required]
    public string PasswordSalt { get; set; } = string.Empty;
    [MaxLength(40)]
    public string Role { get; set; } = "ShowroomAdmin";
    public bool IsActive { get; set; } = true;
    public int FailedLoginAttempts { get; set; }
    public DateTime? LockoutUntilUtc { get; set; }
    public DateTime? LastLoginUtc { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
