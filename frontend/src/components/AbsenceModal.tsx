import { useState } from 'react'
import type { Employee, Shift } from '../types'
import { formatTimeRange } from '../services/time'

interface AbsenceModalProps {
  shift: Shift
  employee: Employee | undefined
  onCancel: () => void
  onConfirm: (reason: string) => void
}

export function AbsenceModal({ shift, employee, onCancel, onConfirm }: AbsenceModalProps) {
  const [reason, setReason] = useState('')

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">Report absence</h2>
        <p className="mt-1 text-sm text-slate-500">
          This will mark the assigned cleaner as absent and open the shift for replacement.
        </p>

        <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Employee</dt>
            <dd className="font-medium text-slate-900">{employee?.name ?? 'Unassigned'}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Location</dt>
            <dd className="font-medium text-slate-900">{shift.location}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Time</dt>
            <dd className="font-medium text-slate-900">
              {formatTimeRange(shift.startTime, shift.endTime)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-500">Required skills</dt>
            <dd className="text-right font-medium text-slate-900">
              {shift.requiredSkills.join(', ')}
            </dd>
          </div>
        </dl>

        <label className="mt-5 block text-sm font-medium text-slate-700" htmlFor="absence-reason">
          Reason for absence <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="absence-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={3}
          placeholder="e.g. Sudden illness"
          className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none ring-navy-900/20 placeholder:text-slate-400 focus:ring-2"
        />

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border-2 border-blue-600 bg-white px-5 py-3 text-base font-semibold text-blue-700 hover:bg-blue-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(reason)}
            className="rounded-lg bg-blue-600 px-5 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Confirm absence
          </button>
        </div>
      </div>
    </div>
  )
}
