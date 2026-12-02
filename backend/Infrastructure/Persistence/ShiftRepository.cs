using demo.Application.Shifts;
using demo.Domain;
using Microsoft.EntityFrameworkCore;

namespace demo.Infrastructure.Persistence;

public sealed class ShiftRepository : IShiftRepository
{
    private readonly AppDbContext _db;

    public ShiftRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task AddAsync(Shift shift, CancellationToken cancellationToken)
    {
        _db.Shifts.Add(shift);
        return Task.CompletedTask;
    }

    public Task<Shift?> GetByIdAsync(Guid id, CancellationToken cancellationToken) =>
        _db.Shifts.FirstOrDefaultAsync(shift => shift.Id == id, cancellationToken);

    public async Task<IReadOnlyList<Shift>> ListAsync(CancellationToken cancellationToken) =>
        await _db.Shifts
            .OrderBy(shift => shift.Date)
            .ThenBy(shift => shift.Start)
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<Shift>> ListForEmployeeOnDateAsync(
        Guid employeeId,
        DateOnly date,
        CancellationToken cancellationToken) =>
        await _db.Shifts
            .Where(shift => shift.AssignedEmployeeId == employeeId && shift.Date == date)
            .ToListAsync(cancellationToken);
}
