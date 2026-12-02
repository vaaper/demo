namespace demo.Domain;

public enum Skill
{
    GeneralCleaning,
    FloorMaintenance,
    WindowCleaning,
    DeepCleaning,
}

public static class SkillCatalog
{
    public static string ToName(Skill skill) => skill switch
    {
        Skill.GeneralCleaning => "General cleaning",
        Skill.FloorMaintenance => "Floor maintenance",
        Skill.WindowCleaning => "Window cleaning",
        Skill.DeepCleaning => "Deep cleaning",
        _ => throw new DomainException($"Unknown skill '{skill}'."),
    };

    public static Skill Parse(string value) => value switch
    {
        "General cleaning" => Skill.GeneralCleaning,
        "Floor maintenance" => Skill.FloorMaintenance,
        "Window cleaning" => Skill.WindowCleaning,
        "Deep cleaning" => Skill.DeepCleaning,
        _ => throw new DomainException($"Unknown skill '{value}'."),
    };

    public static List<Skill> ParseList(IEnumerable<string>? values)
    {
        if (values is null)
        {
            throw new DomainException("At least one skill is required.");
        }

        var skills = values.Select(Parse).Distinct().ToList();
        if (skills.Count == 0)
        {
            throw new DomainException("At least one skill is required.");
        }

        return skills;
    }

    public static List<Skill> ParseStored(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return [];
        }

        return value.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(Parse)
            .ToList();
    }

    public static string Store(IEnumerable<Skill> skills) =>
        string.Join(',', skills.Select(ToName));
}
