namespace demo.Domain;

public sealed class Shift
{
    private Shift()
    {
    }

    public Guid Id { get; private set; }

    public DateOnly Date { get; private set; }

    public TimeOnly Start { get; private set; }

    public TimeOnly End { get; private set; }

    public string Location { get; private set; } = string.Empty;

    public List<Skill> RequiredSkills { get; private set; } = [];

    public Guid? AssignedEmployeeId { get; private set; }

    public Guid? OriginalEmployeeId { get; private set; }

    public List<Guid> AbsentEmployeeIds { get; private set; } = [];

    public string? AbsenceReason { get; private set; }

    public ShiftStatus Status { get; private set; }

    public double DurationHours => (End - Start).TotalHours;

    public static Shift Schedule(
        DateOnly date,
        TimeOnly start,
        TimeOnly end,
        string location,
        IReadOnlyCollection<Skill> requiredSkills)
    {
        var details = Describe(start, end, location, requiredSkills);
        return new Shift
        {
            Id = Guid.NewGuid(),
            Date = date,
            Start = start,
            End = end,
            Location = details.Location,
            RequiredSkills = details.Skills,
            Status = ShiftStatus.ReplacementNeeded,
        };
    }

    public static Shift Appoint(
        DateOnly date,
        TimeOnly start,
        TimeOnly end,
        string location,
        IReadOnlyCollection<Skill> requiredSkills,
        Employee employee,
        IEnumerable<Shift> otherShiftsThatDay)
    {
        var details = Describe(start, end, location, requiredSkills);
        EnsureEmployeeCanTake(employee, start, end, requiredSkills, otherShiftsThatDay, null);

        return new Shift
        {
            Id = Guid.NewGuid(),
            Date = date,
            Start = start,
            End = end,
            Location = details.Location,
            RequiredSkills = details.Skills,
            AssignedEmployeeId = employee.Id,
            OriginalEmployeeId = employee.Id,
            Status = ShiftStatus.Confirmed,
        };
    }

    public void ReportAbsence(string? reason)
    {
        if (AssignedEmployeeId is null)
        {
            throw new DomainException("This shift has no assigned employee.");
        }

        if (Status != ShiftStatus.Confirmed)
        {
            throw new DomainException("Only a confirmed shift can be marked absent.");
        }

        var absentEmployeeId = AssignedEmployeeId.Value;
        AbsentEmployeeIds = AbsentEmployeeIds.Append(absentEmployeeId).Distinct().ToList();
        AssignedEmployeeId = null;
        Status = ShiftStatus.ReplacementNeeded;

        var trimmedReason = reason?.Trim();
        AbsenceReason = string.IsNullOrEmpty(trimmedReason) ? null : trimmedReason;
    }

    public void AppointReplacement(Employee employee, IEnumerable<Shift> otherShiftsThatDay)
    {
        if (Status == ShiftStatus.Confirmed)
        {
            throw new DomainException("This shift already has an assigned employee.");
        }

        if (employee.Id == OriginalEmployeeId || AbsentEmployeeIds.Contains(employee.Id))
        {
            throw new DomainException("This employee is already absent from the shift.");
        }

        EnsureEmployeeCanTake(employee, Start, End, RequiredSkills, otherShiftsThatDay, Id);
        AssignedEmployeeId = employee.Id;
        Status = ShiftStatus.Confirmed;
    }

    public void RequireManagerAction()
    {
        if (Status == ShiftStatus.Confirmed || Status == ShiftStatus.ManagerActionRequired)
        {
            return;
        }

        Status = ShiftStatus.ManagerActionRequired;
    }

    private static ShiftDetails Describe(
        TimeOnly start,
        TimeOnly end,
        string location,
        IReadOnlyCollection<Skill> requiredSkills)
    {
        if (start >= end)
        {
            throw new DomainException("Shift start must be before the end.");
        }

        var trimmedLocation = location.Trim();
        if (trimmedLocation.Length == 0)
        {
            throw new DomainException("Location is required.");
        }

        if (requiredSkills.Count == 0)
        {
            throw new DomainException("At least one skill is required.");
        }

        return new ShiftDetails(trimmedLocation, requiredSkills.Distinct().ToList());
    }

    private sealed record ShiftDetails(string Location, List<Skill> Skills);

    private static void EnsureEmployeeCanTake(
        Employee employee,
        TimeOnly start,
        TimeOnly end,
        IReadOnlyCollection<Skill> requiredSkills,
        IEnumerable<Shift> otherShiftsThatDay,
        Guid? shiftId)
    {
        if (employee.EmploymentStatus != EmploymentStatus.Active)
        {
            throw new DomainException("Currently on leave.");
        }

        var missingSkills = employee.MissingSkills(requiredSkills);
        if (missingSkills.Count > 0)
        {
            throw new DomainException($"Missing skills: {string.Join(", ", missingSkills.Select(SkillCatalog.ToName))}.");
        }

        var sameEmployee = otherShiftsThatDay
            .Where(shift =>
                shift.Id != shiftId &&
                shift.AssignedEmployeeId == employee.Id &&
                shift.Status == ShiftStatus.Confirmed)
            .ToList();

        if (sameEmployee.Any(shift => start < shift.End && shift.Start < end))
        {
            throw new DomainException("Has an overlapping confirmed shift.");
        }

        var hoursAfterAssignment = sameEmployee.Sum(shift => shift.DurationHours) + (end - start).TotalHours;
        if (hoursAfterAssignment > Employee.MaxDailyHours)
        {
            throw new DomainException($"Assignment would exceed {Employee.MaxDailyHours} hours in the day.");
        }
    }
}
