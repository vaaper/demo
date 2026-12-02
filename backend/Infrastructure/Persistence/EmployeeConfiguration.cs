using demo.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace demo.Infrastructure.Persistence;

public sealed class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.ToTable("Employees");
        builder.HasKey(employee => employee.Id);
        builder.Property(employee => employee.Name).HasMaxLength(200).IsRequired();
        builder.Property(employee => employee.Initials).HasMaxLength(8).IsRequired();
        builder.Property(employee => employee.Skills)
            .HasConversion(
                skills => SkillCatalog.Store(skills),
                value => SkillCatalog.ParseStored(value),
                new ValueComparer<List<Skill>>(
                    (left, right) => left != null && right != null && left.SequenceEqual(right),
                    skills => skills.Aggregate(0, (hash, skill) => HashCode.Combine(hash, skill.GetHashCode())),
                    skills => skills.ToList()))
            .HasColumnName("Skills")
            .IsRequired();
        builder.Property(employee => employee.EmploymentStatus)
            .HasConversion(
                status => EmploymentStatusCatalog.ToName(status),
                value => EmploymentStatusCatalog.Parse(value))
            .HasMaxLength(32)
            .IsRequired();
    }
}
