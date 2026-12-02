namespace demo.Domain;

public enum EmploymentStatus
{
    Active,
    OnLeave,
}

public static class EmploymentStatusCatalog
{
    public static string ToName(EmploymentStatus status) => status switch
    {
        EmploymentStatus.Active => "Active",
        EmploymentStatus.OnLeave => "On leave",
        _ => throw new DomainException($"Unknown employment status '{status}'."),
    };

    public static EmploymentStatus Parse(string value) => value switch
    {
        "Active" => EmploymentStatus.Active,
        "On leave" => EmploymentStatus.OnLeave,
        _ => throw new DomainException($"Unknown employment status '{value}'."),
    };
}
