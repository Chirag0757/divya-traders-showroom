using System.Text.RegularExpressions;

namespace DivyaTraders.Application.Common;

public static partial class InquiryEmailRouting
{
    public const string DefaultIndiaEmail = "pacardpower2000@gmail.com";
    public const string DefaultInternationalEmail = "divyatraders125@gmail.com";

    public static (IReadOnlyList<string> Recipients, string RoutingLabel) ResolveRecipients(
        string? phoneNumber,
        string? indiaEmail,
        string? internationalEmail)
    {
        var resolvedIndia = string.IsNullOrWhiteSpace(indiaEmail) ? DefaultIndiaEmail : indiaEmail.Trim();
        var resolvedIntl = string.IsNullOrWhiteSpace(internationalEmail) ? DefaultInternationalEmail : internationalEmail.Trim();

        var normalized = NormalizePhone(phoneNumber);
        if (string.IsNullOrEmpty(normalized) || !HasDigits(normalized))
        {
            var both = new[] { resolvedIndia, resolvedIntl }
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray();
            return (both, "India & International (No phone number provided)");
        }

        if (IsIndianPhoneNumber(normalized))
            return (new[] { resolvedIndia }, "India");

        return (new[] { resolvedIntl }, "International");
    }

    public static bool IsIndianPhoneNumber(string? phoneNumber)
    {
        var normalized = NormalizePhone(phoneNumber);
        if (string.IsNullOrEmpty(normalized) || !HasDigits(normalized))
            return false;

        // Explicit international dial code for India (+91 or 0091) followed by 10 digits
        if (IndiaInternationalPrefixRegex().IsMatch(normalized))
            return true;

        // Any other explicit international prefix is non-Indian
        if (normalized.StartsWith('+') || normalized.StartsWith("00", StringComparison.Ordinal))
            return false;

        // Country code 91 without '+' followed by a 10-digit Indian mobile number
        if (IndiaBareCountryCodeMobileRegex().IsMatch(normalized))
            return true;

        // Domestic trunk prefix 0 + 10-digit Indian mobile number, or bare 10-digit mobile number (starts with 6-9)
        return IndiaLocalMobileRegex().IsMatch(normalized);
    }

    private static string NormalizePhone(string? phoneNumber)
    {
        if (string.IsNullOrWhiteSpace(phoneNumber))
            return string.Empty;

        return PhoneSeparatorsRegex().Replace(phoneNumber.Trim(), string.Empty);
    }

    private static bool HasDigits(string value)
    {
        foreach (var ch in value)
        {
            if (char.IsDigit(ch)) return true;
        }
        return false;
    }

    [GeneratedRegex(@"[\s\-\.\(\)]+")]
    private static partial Regex PhoneSeparatorsRegex();

    [GeneratedRegex(@"^(?:\+91|0091)\d{10}$")]
    private static partial Regex IndiaInternationalPrefixRegex();

    [GeneratedRegex(@"^91[6-9]\d{9}$")]
    private static partial Regex IndiaBareCountryCodeMobileRegex();

    [GeneratedRegex(@"^0?[6-9]\d{9}$")]
    private static partial Regex IndiaLocalMobileRegex();
}
