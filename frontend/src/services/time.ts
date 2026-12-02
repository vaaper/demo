export const MAX_DAILY_HOURS = 8

export function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function shiftDurationHours(startTime: string, endTime: string): number {
  return (timeToMinutes(endTime) - timeToMinutes(startTime)) / 60
}

export function windowsOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  return timeToMinutes(startA) < timeToMinutes(endB) && timeToMinutes(startB) < timeToMinutes(endA)
}

export function formatTimeRange(startTime: string, endTime: string): string {
  return `${startTime}–${endTime}`
}

export function formatDisplayDate(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function todayIso(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function formatIsoDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) {
    return isoDate
  }

  return formatDisplayDate(new Date(year, month - 1, day))
}

export function compareShifts(
  a: { date: string; startTime: string },
  b: { date: string; startTime: string },
): number {
  const byDate = a.date.localeCompare(b.date)
  return byDate !== 0 ? byDate : a.startTime.localeCompare(b.startTime)
}
