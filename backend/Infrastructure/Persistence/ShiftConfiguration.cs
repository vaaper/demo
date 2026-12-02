using demo.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace demo.Infrastructure.Persistence;

public sealed class ShiftConfiguration : IEntityTypeConfiguration<Shift>
{
    public void Configure(EntityTypeBuilder<Shift> builder)
    {
        builder.ToTable("Shifts");
        builder.HasKey(shift => shift.Id);
        builder.Property(shift => shift.Location).HasMaxLength(200).IsRequired();
        builder.Property(shift => shift.RequiredSkills)
            .HasConversion(
                skills => SkillCatalog.Store(skills),
                value => SkillCatalog.ParseStored(value),
                new ValueComparer<List<Skill>>(
                    (left, right) => left != null && right != null && left.SequenceEqual(right),
                    skills => skills.Aggregate(0, (hash, skill) => HashCode.Combine(hash, skill.GetHashCode())),
                    skills => skills.ToList()))
            .HasColumnName("RequiredSkills")
            .IsRequired();
        builder.Property(shift => shift.Status)
            .HasConversion(
                status => ShiftStatusCatalog.ToName(status),
                value => ShiftStatusCatalog.Parse(value))
            .HasMaxLength(32)
            .IsRequired();
        builder.Property(shift => shift.AbsenceReason).HasMaxLength(500);
        builder.Property(shift => shift.AbsentEmployeeIds)
            .HasConversion(
                ids => string.Join(',', ids),
                value => string.IsNullOrWhiteSpace(value)
                    ? new List<Guid>()
                    : value.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                        .Select(Guid.Parse)
                        .ToList(),
                new ValueComparer<List<Guid>>(
                    (left, right) => left != null && right != null && left.SequenceEqual(right),
                    ids => ids.Aggregate(0, (hash, id) => HashCode.Combine(hash, id.GetHashCode())),
                    ids => ids.ToList()))
            .HasColumnName("AbsentEmployeeIds")
            .IsRequired();
        builder.HasOne<Employee>()
            .WithMany()
            .HasForeignKey(shift => shift.AssignedEmployeeId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne<Employee>()
            .WithMany()
            .HasForeignKey(shift => shift.OriginalEmployeeId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
