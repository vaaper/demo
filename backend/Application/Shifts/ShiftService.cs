using demo.Application.Employees;
using demo.Application.Scheduling;
using demo.Domain;

namespace demo.Application.Shifts;

public sealed class ShiftService
{
    private readonly IShiftRepository _shifts;
    private readonly IEmployeeRepository _employees;
    private readonly IUnitOfWork _unitOfWork;

    public ShiftService(IShiftRepository shifts, IEmployeeRepository employees, IUnitOfWork unitOfWork)
    {
        _shifts = shifts;
        _employees = employees;
        _unitOfWork = unitOfWork;
    }

    public async Task<IReadOnlyList<ShiftDto>> ListAsync(CancellationToken cancellationToken)
    {
        var shifts = await _shifts.ListAsync(cancellationToken);
        return shifts.Select(ToDto).ToList();
    }

    public async Task<ShiftDto?> GetAsync(Guid id, CancellationToken cancellationToken)
    {
        var shift = await _shifts.GetByIdAsync(id, cancellationToken);
        return shift is null ? null : ToDto(shift);
    }

    public async Task<ShiftDto> CreateAsync(CreateShiftRequest request, CancellationToken cancellationToken)
    {
        var shift = Shift.Schedule(
            ScheduleTime.ParseDate(request.Date),
            ScheduleTime.ParseTime(request.StartTime, "Start time"),
            ScheduleTime.ParseTime(request.EndTime, "End time"),
            request.Location,
            SkillCatalog.ParseList(request.RequiredSkills));

        await _shifts.AddAsync(shift, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return ToDto(shift);
    }

    public async Task<ShiftDto> ReportAbsenceAsync(Guid id, string? reason, CancellationToken cancellationToken)
    {
        var shift = await _shifts.GetByIdAsync(id, cancellationToken)
            ?? throw new DomainException("Shift was not found.");

        shift.ReportAbsence(reason);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return ToDto(shift);
    }

    public async Task<ShiftDto> AppointReplacementAsync(
        Guid id,
        Guid employeeId,
        CancellationToken cancellationToken)
    {
        var shift = await _shifts.GetByIdAsync(id, cancellationToken)
            ?? throw new DomainException("Shift was not found.");
        var employee = await _employees.GetByIdAsync(employeeId, cancellationToken)
            ?? throw new DomainException("Employee was not found.");
        var others = await _shifts.ListForEmployeeOnDateAsync(employee.Id, shift.Date, cancellationToken);

        shift.AppointReplacement(employee, others);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return ToDto(shift);
    }

    public async Task<ShiftDto> RequireManagerActionAsync(Guid id, CancellationToken cancellationToken)
    {
        var shift = await _shifts.GetByIdAsync(id, cancellationToken)
            ?? throw new DomainException("Shift was not found.");

        shift.RequireManagerAction();
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return ToDto(shift);
    }

    private static ShiftDto ToDto(Shift shift) => new(
        shift.Id,
        ScheduleTime.Format(shift.Date),
        ScheduleTime.Format(shift.Start),
        ScheduleTime.Format(shift.End),
        shift.Location,
        shift.RequiredSkills.Select(SkillCatalog.ToName).ToList(),
        shift.AssignedEmployeeId,
        shift.OriginalEmployeeId,
        shift.AbsentEmployeeIds,
        shift.AbsenceReason,
        ShiftStatusCatalog.ToName(shift.Status));
}
