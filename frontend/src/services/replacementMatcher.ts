import type { Employee, MatchReason, ReplacementCandidate, Shift } from '../types'
import {
  MAX_DAILY_HOURS,
  shiftDurationHours,
  todayIso,
  windowsOverlap,
} from './time'

export function getEmployeeWorkingHours(
  employeeId: string,
  shifts: Shift[],
  excludeShiftId?: string,
  date?: string,
): number {
  return shifts
    .filter(
      (shift) =>
        shift.id !== excludeShiftId &&
        shift.assignedEmployeeId === employeeId &&
        shift.status === 'Confirmed' &&
        (date === undefined || shift.date === date),
    )
    .reduce((total, shift) => total + shiftDurationHours(shift.startTime, shift.endTime), 0)
}

export function findSuitableReplacements(
  shift: Shift,
  employees: Employee[],
  shifts: Shift[],
): ReplacementCandidate[] {
  const shiftHours = shiftDurationHours(shift.startTime, shift.endTime)

  const candidates = employees
    .filter((employee) => employee.id !== shift.originalEmployeeId)
    .filter((employee) => !shift.absentEmployeeIds.includes(employee.id))
    .map((employee) => {
      const reasons: MatchReason[] = []
      const workingHoursToday = getEmployeeWorkingHours(employee.id, shifts, shift.id, shift.date)
      const hoursAfterAssignment = workingHoursToday + shiftHours

      const isActive = employee.employmentStatus === 'Active'
      reasons.push({
        text: isActive ? 'Employment status is active' : 'Currently on leave',
        passed: isActive,
      })

      const missingSkills = shift.requiredSkills.filter(
        (skill) => !employee.skills.includes(skill),
      )
      reasons.push({
        text:
          missingSkills.length === 0
            ? `Has required skills: ${shift.requiredSkills.join(', ')}`
            : `Missing skills: ${missingSkills.join(', ')}`,
        passed: missingSkills.length === 0,
      })

      const overlapping = shifts.some(
        (other) =>
          other.id !== shift.id &&
          other.date === shift.date &&
          other.assignedEmployeeId === employee.id &&
          other.status === 'Confirmed' &&
          windowsOverlap(shift.startTime, shift.endTime, other.startTime, other.endTime),
      )
      reasons.push({
        text: overlapping ? 'Has an overlapping confirmed shift' : 'No overlapping shift',
        passed: !overlapping,
      })

      const withinHours = hoursAfterAssignment < MAX_DAILY_HOURS
      reasons.push({
        text: withinHours
          ? `${workingHoursToday}h today + ${shiftHours}h shift = ${hoursAfterAssignment}h (under ${MAX_DAILY_HOURS}h)`
          : `Would reach ${hoursAfterAssignment}h today (limit is under ${MAX_DAILY_HOURS}h)`,
        passed: withinHours,
      })

      const suitable =
        isActive && missingSkills.length === 0 && !overlapping && withinHours

      const remainingCapacity = MAX_DAILY_HOURS - hoursAfterAssignment
      const skillScore = employee.skills.filter((skill) =>
        shift.requiredSkills.includes(skill),
      ).length
      const score = suitable ? remainingCapacity * 10 + skillScore : -1

      return {
        employee,
        suitable,
        reasons,
        score,
        workingHoursToday,
        hoursAfterAssignment,
      }
    })

  return candidates.sort((a, b) => {
    if (a.suitable !== b.suitable) {
      return a.suitable ? -1 : 1
    }
    if (b.score !== a.score) {
      return b.score - a.score
    }
    return a.employee.name.localeCompare(b.employee.name)
  })
}

export function countAvailableEmployees(employees: Employee[], shifts: Shift[]): number {
  return employees.filter((employee) => {
    if (employee.employmentStatus !== 'Active') {
      return false
    }
    return getEmployeeWorkingHours(employee.id, shifts, undefined, todayIso()) < MAX_DAILY_HOURS
  }).length
}
