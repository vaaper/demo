using demo.Domain;

namespace demo.Application.Scheduling;

public static class ScheduleTime
{
    public static TimeOnly ParseTime(string value, string fieldName)
    {
        if (TimeOnly.TryParseExact(value, "HH:mm", out var time))
        {
            return time;
        }

        throw new DomainException($"{fieldName} must use HH:mm.");
    }

    public static DateOnly ParseDate(string value)
    {
        if (DateOnly.TryParseExact(value, "yyyy-MM-dd", out var date))
        {
            return date;
        }

        throw new DomainException("Date must use yyyy-MM-dd.");
    }

    public static string Format(TimeOnly time) => time.ToString("HH:mm");

    public static string Format(DateOnly date) => date.ToString("yyyy-MM-dd");
}
