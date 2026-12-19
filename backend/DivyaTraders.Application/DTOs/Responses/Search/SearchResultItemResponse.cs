namespace DivyaTraders.Application.DTOs.Responses.Search;

public record SearchResultItemResponse(
    string ItemType,
    int Id,
    string Title,
    string Subtitle,
    string Code,
    string Slug,
    string ImageUrl,
    string CategoryOrType,
    string TargetUrl
);

public record UnifiedSearchResponse(
    string Query,
    int Total,
    List<SearchResultItemResponse> Results
);
