namespace demo.Domain;

public sealed class Employee
{
    public const double MaxDailyHours = 8;

    private Employee()
    {
    }

    public Guid Id { get; private set; }

    public string Name { get; private set; } = string.Empty;

    public string Initials { get; private set; } = string.Empty;

    public List<Skill> Skills { get; private set; } = [];

    public TimeOnly AvailableFrom { get; private set; }

    public TimeOnly AvailableTo { get; private set; }

    public EmploymentStatus EmploymentStatus { get; private set; }

    public static Employee Create(
        string name,
        string initials,
        IReadOnlyCollection<Skill> skills,
        TimeOnly availableFrom,
        TimeOnly availableTo,
        EmploymentStatus employmentStatus)
    {
        var details = Normalize(name, initials, skills, availableFrom, availableTo, employmentStatus);
        return new Employee
        {
            Id = Guid.NewGuid(),
            Name = details.Name,
            Initials = details.Initials,
            Skills = details.Skills,
            AvailableFrom = details.AvailableFrom,
            AvailableTo = details.AvailableTo,
            EmploymentStatus = details.EmploymentStatus,
        };
    }

    public void Update(
        string name,
        string initials,
        IReadOnlyCollection<Skill> skills,
        TimeOnly availableFrom,
        TimeOnly availableTo,
        EmploymentStatus employmentStatus)
    {
        var details = Normalize(name, initials, skills, availableFrom, availableTo, employmentStatus);
        Name = details.Name;
        Initials = details.Initials;
        Skills = details.Skills;
        AvailableFrom = details.AvailableFrom;
        AvailableTo = details.AvailableTo;
        EmploymentStatus = details.EmploymentStatus;
    }

    private static EmployeeDetails Normalize(
        string name,
        string initials,
        IReadOnlyCollection<Skill> skills,
        TimeOnly availableFrom,
        TimeOnly availableTo,
        EmploymentStatus employmentStatus)
    {
        var trimmedName = name.Trim();
        var trimmedInitials = initials.Trim();

        if (trimmedName.Length == 0)
        {
            throw new DomainException("Name is required.");
        }

        if (trimmedInitials.Length == 0)
        {
            throw new DomainException("Initials are required.");
        }

        if (skills.Count == 0)
        {
            throw new DomainException("At least one skill is required.");
        }

        if (availableFrom >= availableTo)
        {
            throw new DomainException("Availability start must be before the end.");
        }

        return new EmployeeDetails(
            trimmedName,
            trimmedInitials,
            skills.Distinct().ToList(),
            availableFrom,
            availableTo,
            employmentStatus);
    }

    private sealed record EmployeeDetails(
        string Name,
        string Initials,
        List<Skill> Skills,
        TimeOnly AvailableFrom,
        TimeOnly AvailableTo,
        EmploymentStatus EmploymentStatus);

    public bool IsAvailableFor(TimeOnly start, TimeOnly end) =>
        AvailableFrom <= start && AvailableTo >= end;

    public bool HasSkills(IEnumerable<Skill> requiredSkills) =>
        requiredSkills.All(Skills.Contains);

    public IReadOnlyList<Skill> MissingSkills(IEnumerable<Skill> requiredSkills) =>
        requiredSkills.Where(skill => !Skills.Contains(skill)).Distinct().ToList();
}
