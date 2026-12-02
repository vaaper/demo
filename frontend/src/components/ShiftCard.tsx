import type { Employee, Shift } from '../types'
import { formatIsoDate, formatTimeRange } from '../services/time'
import { StatusBadge } from './StatusBadge'

interface ShiftCardProps {
  shift: Shift
  assignedEmployee?: Employee
  originalEmployee?: Employee
  onReportAbsence: (shift: Shift) => void
  onFindReplacement: (shift: Shift) => void
}

export function ShiftCard({
  shift,
  assignedEmployee,
  originalEmployee,
  onReportAbsence,
  onFindReplacement,
}: ShiftCardProps) {
  const canReportAbsence = shift.status === 'Confirmed' && Boolean(shift.assignedEmployeeId)
  const needsReplacement =
    shift.status === 'Replacement needed' || shift.status === 'Manager action required'

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            {formatIsoDate(shift.date)} · {formatTimeRange(shift.startTime, shift.endTime)}
          </p>
          <p className="mt-1 text-sm text-slate-600">{shift.location}</p>
        </div>
        <StatusBadge status={shift.status} />
      </div>

      <dl className="mt-4 grid gap-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Assigned</dt>
          <dd className="font-medium text-slate-800">
            {assignedEmployee?.name ?? 'Unassigned'}
          </dd>
        </div>
        {shift.absentEmployeeIds.length > 0 ? (
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Absent</dt>
            <dd className="text-amber-800">{originalEmployee?.name ?? 'Recorded'}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Skills</dt>
          <dd className="text-right text-slate-800">{shift.requiredSkills.join(', ')}</dd>
        </div>
      </dl>

      <div className="mt-4">
        {canReportAbsence ? (
          <button
            type="button"
            onClick={() => onReportAbsence(shift)}
            className="inline-flex w-full items-center justify-center rounded-lg border border-blue-600 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow-sm hover:bg-blue-600 hover:text-white"
          >
            Report absence
          </button>
        ) : null}
        {needsReplacement ? (
          <button
            type="button"
            onClick={() => onFindReplacement(shift)}
            className="inline-flex w-full items-center justify-center rounded-lg border border-blue-600 bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Assign employee
          </button>
        ) : null}
      </div>
    </article>
  )
}
