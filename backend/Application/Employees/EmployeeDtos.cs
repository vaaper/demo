namespace demo.Application.Employees;

public sealed record EmployeeDto(
    Guid Id,
    string Name,
    string Initials,
    IReadOnlyList<string> Skills,
    string AvailableFrom,
    string AvailableTo,
    string EmploymentStatus);

public sealed record CreateEmployeeRequest(
    string Name,
    string Initials,
    IReadOnlyList<string> Skills,
    string AvailableFrom,
    string AvailableTo,
    string EmploymentStatus);
