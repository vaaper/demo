namespace demo.Domain;

public enum ShiftStatus
{
    Confirmed,
    ReplacementNeeded,
    ManagerActionRequired,
}

public static class ShiftStatusCatalog
{
    public static string ToName(ShiftStatus status) => status switch
    {
        ShiftStatus.Confirmed => "Confirmed",
        ShiftStatus.ReplacementNeeded => "Replacement needed",
        ShiftStatus.ManagerActionRequired => "Manager action required",
        _ => throw new DomainException($"Unknown shift status '{status}'."),
    };

    public static ShiftStatus Parse(string value) => value switch
    {
        "Confirmed" => ShiftStatus.Confirmed,
        "Replacement needed" => ShiftStatus.ReplacementNeeded,
        "Manager action required" => ShiftStatus.ManagerActionRequired,
        _ => throw new DomainException($"Unknown shift status '{value}'."),
    };
}
