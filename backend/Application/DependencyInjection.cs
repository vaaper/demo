using demo.Application.Employees;
using demo.Application.Shifts;
using Microsoft.Extensions.DependencyInjection;

namespace demo.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<EmployeeService>();
        services.AddScoped<ShiftService>();
        return services;
    }
}
