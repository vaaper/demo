namespace demo.Application.Shifts;

public sealed record ShiftDto(
    Guid Id,
    string Date,
    string StartTime,
    string EndTime,
    string Location,
    IReadOnlyList<string> RequiredSkills,
    Guid? AssignedEmployeeId,
    Guid? OriginalEmployeeId,
    IReadOnlyList<Guid> AbsentEmployeeIds,
    string? AbsenceReason,
    string Status);

public sealed record ReportAbsenceRequest(string? Reason);

public sealed record AppointReplacementRequest(Guid EmployeeId);

public sealed record CreateShiftRequest(
    string Date,
    string StartTime,
    string EndTime,
    string Location,
    IReadOnlyList<string> RequiredSkills);
