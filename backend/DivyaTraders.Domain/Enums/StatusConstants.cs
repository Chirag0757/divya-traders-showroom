namespace DivyaTraders.Domain.Enums;

public static class InquiryStatuses
{
    public const string New = "New";
    public const string InProgress = "In Progress";
    public const string Completed = "Completed";

    public static readonly string[] Allowed = [New, InProgress, Completed];
}

public static class ContactStatuses
{
    public const string New = "New";
    public const string InProgress = "In Progress";
    public const string Resolved = "Resolved";
    public const string Completed = "Completed";

    public static readonly string[] Allowed = [New, InProgress, Resolved, Completed];
}

public enum SortOrder
{
    Asc,
    Desc
}
