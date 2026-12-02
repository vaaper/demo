using demo.Domain;

namespace demo.Application.Employees;

public interface IEmployeeRepository
{
    Task AddAsync(Employee employee, CancellationToken cancellationToken);

    Task<Employee?> GetByIdAsync(Guid id, CancellationToken cancellationToken);

    Task<IReadOnlyList<Employee>> ListAsync(CancellationToken cancellationToken);
}
