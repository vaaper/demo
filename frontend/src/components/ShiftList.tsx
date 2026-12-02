import { useState } from 'react'
import type { Employee, Shift } from '../types'
import { compareShifts, formatIsoDate, formatTimeRange } from '../services/time'
import { ShiftCard } from './ShiftCard'
import { StatusBadge } from './StatusBadge'

interface ShiftListProps {
  shifts: Shift[]
  employees: Employee[]
  onReportAbsence: (shift: Shift) => void
  onFindReplacement: (shift: Shift) => void
}

export function ShiftList({
  shifts,
  employees,
  onReportAbsence,
  onFindReplacement,
}: ShiftListProps) {
  const [hiddenDates, setHiddenDates] = useState<Set<string>>(new Set())
  const getEmployee = (id: string | null) => employees.find((employee) => employee.id === id)

  function toggleDate(date: string) {
    setHiddenDates((current) => {
      const next = new Set(current)
      if (next.has(date)) {
        next.delete(date)
      } else {
        next.add(date)
      }
      return next
    })
  }

  if (shifts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <p className="font-medium text-slate-800">No shifts scheduled</p>
        <p className="mt-1 text-sm text-slate-500">There are no shifts scheduled.</p>
      </div>
    )
  }

  const sorted = [...shifts].sort(compareShifts)
  const groups = new Map<string, Shift[]>()
  for (const shift of sorted) {
    const day = groups.get(shift.date) ?? []
    day.push(shift)
    groups.set(shift.date, day)
  }

  return (
    <div className="space-y-6">
      {[...groups.entries()].map(([date, dayShifts]) => {
        const hidden = hiddenDates.has(date)
        return (
          <section key={date}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-800">
                {formatIsoDate(date)}
                <span className="ml-2 font-medium text-slate-500">
                  {dayShifts.length} shift{dayShifts.length === 1 ? '' : 's'}
                </span>
              </h3>
              <button
                type="button"
                onClick={() => toggleDate(date)}
                aria-expanded={!hidden}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {hidden ? 'Show' : 'Hide'}
              </button>
            </div>
            {hidden ? null : (
              <DayShifts
                shifts={dayShifts}
                getEmployee={getEmployee}
                onReportAbsence={onReportAbsence}
                onFindReplacement={onFindReplacement}
              />
            )}
          </section>
        )
      })}
    </div>
  )
}

function DayShifts({
  shifts,
  getEmployee,
  onReportAbsence,
  onFindReplacement,
}: {
  shifts: Shift[]
  getEmployee: (id: string | null) => Employee | undefined
  onReportAbsence: (shift: Shift) => void
  onFindReplacement: (shift: Shift) => void
}) {
  return (
    <>
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">Time</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Assigned</th>
              <th className="px-5 py-3">Skills</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((shift) => {
              const assigned = getEmployee(shift.assignedEmployeeId)
              const canReportAbsence =
                shift.status === 'Confirmed' && Boolean(shift.assignedEmployeeId)
              const needsReplacement =
                shift.status === 'Replacement needed' ||
                shift.status === 'Manager action required'

              return (
                <tr key={shift.id} className="border-t border-slate-100">
                  <td className="px-5 py-4 font-medium text-slate-900">
                    {formatTimeRange(shift.startTime, shift.endTime)}
                  </td>
                  <td className="px-5 py-4 text-slate-700">{shift.location}</td>
                  <td className="px-5 py-4 text-slate-700">{assigned?.name ?? 'Unassigned'}</td>
                  <td className="px-5 py-4 text-slate-600">{shift.requiredSkills.join(', ')}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={shift.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    {canReportAbsence ? (
                      <button
                        type="button"
                        onClick={() => onReportAbsence(shift)}
                        className="inline-flex items-center justify-center rounded-lg border border-blue-600 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-600 hover:text-white"
                      >
                        Report absence
                      </button>
                    ) : null}
                    {needsReplacement ? (
                      <button
                        type="button"
                        onClick={() => onFindReplacement(shift)}
                        className="inline-flex items-center justify-center rounded-lg border border-blue-600 bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
                      >
                        Assign employee
                      </button>
                    ) : null}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:hidden">
        {shifts.map((shift) => (
          <ShiftCard
            key={shift.id}
            shift={shift}
            assignedEmployee={getEmployee(shift.assignedEmployeeId)}
            originalEmployee={getEmployee(shift.originalEmployeeId)}
            onReportAbsence={onReportAbsence}
            onFindReplacement={onFindReplacement}
          />
        ))}
      </div>
    </>
  )
}
