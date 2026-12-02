using demo.Domain;

namespace demo.Application.Shifts;

public interface IShiftRepository
{
    Task AddAsync(Shift shift, CancellationToken cancellationToken);

    Task<Shift?> GetByIdAsync(Guid id, CancellationToken cancellationToken);

    Task<IReadOnlyList<Shift>> ListAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<Shift>> ListForEmployeeOnDateAsync(
        Guid employeeId,
        DateOnly date,
        CancellationToken cancellationToken);
}
