using System.Security.Cryptography;
using System.Text;

namespace DivyaTraders.Infrastructure.Services;

public static class SecurityHashing
{
    private const int SaltSize = 16;
    private const int HashSize = 32;
    private const int Iterations = 100_000;

    public static (string Hash, string Salt) HashPassword(string password)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(SaltSize);
        byte[] hash = Rfc2898DeriveBytes.Pbkdf2(
            Encoding.UTF8.GetBytes(password),
            salt,
            Iterations,
            HashAlgorithmName.SHA256,
            HashSize
        );
        return (Convert.ToBase64String(hash), Convert.ToBase64String(salt));
    }

    public static bool VerifyPassword(string password, string storedHash, string storedSalt)
    {
        byte[] salt = Convert.FromBase64String(storedSalt);
        byte[] expectedHash = Convert.FromBase64String(storedHash);
        byte[] actualHash = Rfc2898DeriveBytes.Pbkdf2(
            Encoding.UTF8.GetBytes(password),
            salt,
            Iterations,
            HashAlgorithmName.SHA256,
            HashSize
        );
        return CryptographicOperations.FixedTimeEquals(actualHash, expectedHash);
    }

    public static (string Hash, string Salt) HashOtp(string otp)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(16);
        byte[] payload = Encoding.UTF8.GetBytes($"{Convert.ToBase64String(salt)}:{otp}");
        byte[] hash = SHA256.HashData(payload);
        return (Convert.ToBase64String(hash), Convert.ToBase64String(salt));
    }

    public static bool VerifyOtp(string otp, string storedHash, string storedSalt)
    {
        byte[] expected = Convert.FromBase64String(storedHash);
        byte[] payload = Encoding.UTF8.GetBytes($"{storedSalt}:{otp}");
        byte[] actual = SHA256.HashData(payload);
        return CryptographicOperations.FixedTimeEquals(actual, expected);
    }

    public static string GenerateNumericOtp(int digits = 6)
    {
        int max = (int)Math.Pow(10, digits);
        int min = max / 10;
        return RandomNumberGenerator.GetInt32(min, max).ToString();
    }
}
