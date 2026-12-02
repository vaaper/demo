import { useState } from 'react'
import { AlertTriangle, CalendarCheck, CircleAlert, Users, ClipboardList } from 'lucide-react'
import { ShiftFormModal } from '../components/ShiftFormModal'
import { ShiftList } from '../components/ShiftList'
import { SummaryCard } from '../components/SummaryCard'
import type { CreateShiftRequest } from '../services/api'
import type { DashboardSummary, Employee, Shift } from '../types'

interface DashboardProps {
  summary: DashboardSummary
  shifts: Shift[]
  employees: Employee[]
  onReportAbsence: (shift: Shift) => void
  onFindReplacement: (shift: Shift) => void
  onCreateShift: (values: CreateShiftRequest) => Promise<void>
}

export function Dashboard({
  summary,
  shifts,
  employees,
  onReportAbsence,
  onFindReplacement,
  onCreateShift,
}: DashboardProps) {
  const [creating, setCreating] = useState(false)
  const replacementNeeded = shifts.filter((shift) => shift.status === 'Replacement needed')
  const managerAction = shifts.filter((shift) => shift.status === 'Manager action required')

  return (
    <div className="space-y-6">
      {replacementNeeded.length > 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">
            {replacementNeeded.length} shift
            {replacementNeeded.length === 1 ? '' : 's'} need a replacement. Use Assign employee to
            cover the open work.
          </p>
        </div>
      ) : null}

      {managerAction.length > 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">
            {managerAction.length} unresolved shift
            {managerAction.length === 1 ? '' : 's'} require manager attention. No suitable
            replacement was found.
          </p>
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total shifts today"
          value={summary.totalShiftsToday}
          hint="Scheduled for today"
          icon={ClipboardList}
        />
        <SummaryCard
          title="Confirmed shifts"
          value={summary.confirmedShifts}
          hint="Covered and assigned"
          icon={CalendarCheck}
          tone="success"
        />
        <SummaryCard
          title="Open shifts"
          value={summary.openShifts}
          hint="Replacement or manager action"
          icon={AlertTriangle}
          tone={summary.openShifts > 0 ? 'warning' : 'default'}
        />
        <SummaryCard
          title="Employees available"
          value={summary.employeesAvailable}
          hint="Active staff under 8 hours"
          icon={Users}
        />
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Shifts</h2>
            <p className="text-sm text-slate-500">
              Every scheduled date. Report an absence to start the replacement workflow.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Create shift
          </button>
        </div>
        <ShiftList
          shifts={shifts}
          employees={employees}
          onReportAbsence={onReportAbsence}
          onFindReplacement={onFindReplacement}
        />
      </section>

      {creating ? (
        <ShiftFormModal
          onCancel={() => setCreating(false)}
          onSave={async (values) => {
            await onCreateShift(values)
            setCreating(false)
          }}
        />
      ) : null}
    </div>
  )
}
