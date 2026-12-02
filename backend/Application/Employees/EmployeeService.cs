using demo.Application.Scheduling;
using demo.Domain;

namespace demo.Application.Employees;

public sealed class EmployeeService
{
    private readonly IEmployeeRepository _employees;
    private readonly IUnitOfWork _unitOfWork;

    public EmployeeService(IEmployeeRepository employees, IUnitOfWork unitOfWork)
    {
        _employees = employees;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<EmployeeDto>> ListAsync(CancellationToken cancellationToken)
    {
        var employees = await _employees.ListAsync(cancellationToken);
        return employees.Select(ToDto).ToList();
    }

    public async Task<EmployeeDto?> GetAsync(Guid id, CancellationToken cancellationToken)
    {
        var employee = await _employees.GetByIdAsync(id, cancellationToken);
        return employee is null ? null : ToDto(employee);
    }

    public async Task<EmployeeDto> CreateAsync(CreateEmployeeRequest request, CancellationToken cancellationToken)
    {
        var employee = Employee.Create(
            request.Name,
            request.Initials,
            SkillCatalog.ParseList(request.Skills),
            ScheduleTime.ParseTime(request.AvailableFrom, "Available from"),
            ScheduleTime.ParseTime(request.AvailableTo, "Available to"),
            EmploymentStatusCatalog.Parse(request.EmploymentStatus));

        await _employees.AddAsync(employee, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return ToDto(employee);
    }

    public async Task<EmployeeDto> UpdateAsync(
        Guid id,
        CreateEmployeeRequest request,
        CancellationToken cancellationToken)
    {
        var employee = await _employees.GetByIdAsync(id, cancellationToken)
            ?? throw new DomainException("Employee was not found.");

        employee.Update(
            request.Name,
            request.Initials,
            SkillCatalog.ParseList(request.Skills),
            ScheduleTime.ParseTime(request.AvailableFrom, "Available from"),
            ScheduleTime.ParseTime(request.AvailableTo, "Available to"),
            EmploymentStatusCatalog.Parse(request.EmploymentStatus));

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return ToDto(employee);
    }

    public static EmployeeDto ToDto(Employee employee) => new(
        employee.Id,
        employee.Name,
        employee.Initials,
        employee.Skills.Select(SkillCatalog.ToName).ToList(),
        ScheduleTime.Format(employee.AvailableFrom),
        ScheduleTime.Format(employee.AvailableTo),
        EmploymentStatusCatalog.ToName(employee.EmploymentStatus));
}
