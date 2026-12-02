import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react'
import type { Employee, Shift } from '../types'
import { findSuitableReplacements } from '../services/replacementMatcher'
import { formatTimeRange } from '../services/time'

interface ReplacementModalProps {
  shift: Shift
  employees: Employee[]
  shifts: Shift[]
  onClose: () => void
  onAssign: (employeeId: string) => void
  onNoMatch: () => void
}

export function ReplacementModal({
  shift,
  employees,
  shifts,
  onClose,
  onAssign,
  onNoMatch,
}: ReplacementModalProps) {
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const noMatchReported = useRef(false)

  const candidates = useMemo(
    () => findSuitableReplacements(shift, employees, shifts),
    [employees, shift, shifts],
  )
  const suitable = candidates.filter((candidate) => candidate.suitable)

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 450)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!loading && suitable.length === 0 && !noMatchReported.current) {
      noMatchReported.current = true
      onNoMatch()
    }
  }, [loading, onNoMatch, suitable.length])

  const selected = candidates.find((candidate) => candidate.employee.id === selectedId)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">Assign employee</h2>
          <p className="mt-1 text-sm text-slate-500">
            {shift.location} · {formatTimeRange(shift.startTime, shift.endTime)} ·{' '}
            {shift.requiredSkills.join(', ')}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin" />
              <p className="mt-3 text-sm">Matching available employees…</p>
            </div>
          ) : suitable.length === 0 ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 text-red-600" />
                <div>
                  <h3 className="font-semibold text-red-800">No suitable replacement found</h3>
                  <p className="mt-1 text-sm leading-6 text-red-700">
                    No employee meets the skill, hours, and schedule requirements. The shift stays open
                    and is marked as manager action required. An unsuitable employee will not be
                    assigned automatically.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="mb-3 text-sm text-slate-500">
              {suitable.length} suitable {suitable.length === 1 ? 'candidate' : 'candidates'} ·
              best match first
            </p>
          )}

          {!loading
            ? candidates.map((candidate) => {
                const isSelected = selectedId === candidate.employee.id
                return (
                  <button
                    key={candidate.employee.id}
                    type="button"
                    disabled={!candidate.suitable}
                    onClick={() => setSelectedId(candidate.employee.id)}
                    className={`mb-3 w-full rounded-xl border p-4 text-left transition ${
                      candidate.suitable
                        ? isSelected
                          ? 'border-emerald-400 bg-emerald-50 ring-2 ring-emerald-100'
                          : 'border-slate-200 bg-white hover:border-navy-800/30'
                        : 'border-slate-100 bg-slate-50 opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{candidate.employee.name}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Skills: {candidate.employee.skills.join(', ')}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {candidate.workingHoursToday}h today · {candidate.employee.employmentStatus}
                        </p>
                      </div>
                      {candidate.suitable ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" />
                          Suitable
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                          Unsuitable
                        </span>
                      )}
                    </div>
                    <ul className="mt-3 space-y-1">
                      {candidate.reasons.map((reason) => (
                        <li
                          key={reason.text}
                          className={`text-xs ${reason.passed ? 'text-emerald-800' : 'text-red-700'}`}
                        >
                          {reason.passed ? 'Pass: ' : 'Fail: '}
                          {reason.text}
                        </li>
                      ))}
                    </ul>
                  </button>
                )
              })
            : null}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border-2 border-blue-600 bg-white px-5 py-3 text-base font-semibold text-blue-700 hover:bg-blue-50"
          >
            Close
          </button>
          <button
            type="button"
            disabled={!selected?.suitable}
            onClick={() => {
              if (selected?.suitable) {
                onAssign(selected.employee.id)
              }
            }}
            className="rounded-lg bg-blue-600 px-5 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Assign replacement
          </button>
        </div>
      </div>
    </div>
  )
}
