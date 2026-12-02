using demo.Domain;

namespace demo.Infrastructure.Persistence;

public static class DemoDataSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (db.Employees.Any())
        {
            return;
        }

        var employees = new List<Employee>
        {
            Create("Anna Virtanen", "AV", ["General cleaning", "Floor maintenance"], "06:00", "16:00", "Active"),
            Create("Mikko Korhonen", "MK", ["General cleaning", "Window cleaning"], "07:00", "15:00", "Active"),
            Create("Liisa Nieminen", "LN", ["Floor maintenance", "Deep cleaning"], "08:00", "18:00", "Active"),
            Create("Jari Laine", "JL", ["General cleaning"], "06:00", "18:00", "Active"),
            Create("Sofia Mäkinen", "SM", ["Window cleaning", "Deep cleaning", "General cleaning"], "12:00", "22:00", "Active"),
            Create("Petri Heikkinen", "PH", ["Deep cleaning", "Floor maintenance"], "06:00", "12:00", "Active"),
            Create("Emilia Rautio", "ER", ["General cleaning", "Floor maintenance", "Window cleaning"], "08:00", "16:00", "Active"),
            Create("Onni Salminen", "OS", ["Window cleaning", "Deep cleaning"], "16:00", "22:00", "Active"),
            Create("Kaisa Eloranta", "KE", ["Window cleaning", "Deep cleaning"], "16:00", "22:00", "Active"),
            Create("Tuomas Lehtinen", "TL", ["General cleaning"], "07:00", "17:00", "Active"),
            Create("Noora Koskinen", "NK", ["General cleaning", "Deep cleaning"], "08:00", "16:00", "On leave"),
        };

        db.Employees.AddRange(employees);
        db.SaveChanges();

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var appointments = new (string EmployeeName, string Start, string End, string Location, string[] Skills)[]
        {
            ("Mikko Korhonen", "08:00", "12:00", "Shopping Centre West", ["General cleaning"]),
            ("Liisa Nieminen", "09:00", "13:00", "Business Park North", ["Floor maintenance"]),
            ("Emilia Rautio", "13:00", "16:00", "Office Building A", ["General cleaning", "Floor maintenance"]),
            ("Sofia Mäkinen", "12:00", "18:00", "Shopping Centre West", ["Window cleaning"]),
            ("Jari Laine", "14:00", "16:00", "Business Park North", ["General cleaning"]),
            ("Onni Salminen", "16:00", "20:00", "Shopping Centre West", ["Window cleaning"]),
            ("Kaisa Eloranta", "18:00", "22:00", "Hotel Central", ["Window cleaning", "Deep cleaning"]),
        };

        foreach (var appointment in appointments)
        {
            var employee = employees.Single(item => item.Name == appointment.EmployeeName);
            var shift = Shift.Appoint(
                today,
                TimeOnly.Parse(appointment.Start),
                TimeOnly.Parse(appointment.End),
                appointment.Location,
                appointment.Skills.Select(SkillCatalog.Parse).ToList(),
                employee,
                []);
            db.Shifts.Add(shift);
        }

        db.SaveChanges();
    }

    private static Employee Create(
        string name,
        string initials,
        string[] skills,
        string availableFrom,
        string availableTo,
        string status) =>
        Employee.Create(
            name,
            initials,
            skills.Select(SkillCatalog.Parse).ToList(),
            TimeOnly.Parse(availableFrom),
            TimeOnly.Parse(availableTo),
            EmploymentStatusCatalog.Parse(status));
}
