using System.Text.Json;
using System.Text.RegularExpressions;

namespace DivyaTraders.Application.Common.Helpers;

public static class JsonMappingHelper
{
    private static readonly JsonSerializerOptions JsonOpts = new(JsonSerializerDefaults.Web);

    public static string Slugify(string input)
    {
        if (string.IsNullOrWhiteSpace(input)) return string.Empty;
        var lower = input.Trim().ToLowerInvariant();
        lower = Regex.Replace(lower, @"[^a-z0-9\s-]", "");
        lower = Regex.Replace(lower, @"\s+", "-");
        return Regex.Replace(lower, @"-+", "-").Trim('-');
    }

    public static List<string> ParseList(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<string>();
        try { return JsonSerializer.Deserialize<List<string>>(json, JsonOpts) ?? new List<string>(); }
        catch { return new List<string>(); }
    }

    public static Dictionary<string, string> ParseDict(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new Dictionary<string, string>();
        try { return JsonSerializer.Deserialize<Dictionary<string, string>>(json, JsonOpts) ?? new Dictionary<string, string>(); }
        catch { return new Dictionary<string, string>(); }
    }

    public static string Serialize<T>(T value) => JsonSerializer.Serialize(value, JsonOpts);
}
