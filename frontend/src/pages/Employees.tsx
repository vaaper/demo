import { useState } from 'react'
import { EmployeeFormModal } from '../components/EmployeeFormModal'
import type { EmployeeUpdate } from '../services/api'
import { getEmployeeWorkingHours } from '../services/replacementMatcher'
import { MAX_DAILY_HOURS, todayIso } from '../services/time'
import type { Employee, Shift } from '../types'

interface EmployeesProps {
  employees: Employee[]
  shifts: Shift[]
  onSave: (id: string, values: EmployeeUpdate) => Promise<void>
  onCreate: (values: EmployeeUpdate) => Promise<void>
}

export function Employees({ employees, shifts, onSave, onCreate }: EmployeesProps) {
  const [editing, setEditing] = useState<Employee | null>(null)
  const [creating, setCreating] = useState(false)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Employees</h2>
          <p className="text-sm text-slate-500">
            Skills, status, and hours already assigned today.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          Create person
        </button>
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Skills</th>
              <th className="px-5 py-3">Working hours</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3"> </th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => {
              const hours = getEmployeeWorkingHours(employee.id, shifts, undefined, todayIso())
              return (
                <tr key={employee.id} className="border-t border-slate-100">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white">
                        {employee.initials}
                      </span>
                      <span className="font-medium text-slate-900">{employee.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{employee.skills.join(', ')}</td>
                  <td className="px-5 py-4 text-slate-700">
                    {hours}h / {MAX_DAILY_HOURS}h
                  </td>
                  <td className="px-5 py-4">
                    <EmploymentBadge status={employee.employmentStatus} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <EditButton onClick={() => setEditing(employee)} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:hidden">
        {employees.map((employee) => {
          const hours = getEmployeeWorkingHours(employee.id, shifts, undefined, todayIso())
          return (
            <article
              key={employee.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white">
                    {employee.initials}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{employee.name}</p>
                  </div>
                </div>
                <EmploymentBadge status={employee.employmentStatus} />
              </div>
              <p className="mt-3 text-sm text-slate-600">{employee.skills.join(', ')}</p>
              <p className="mt-2 text-sm text-slate-500">
                Working hours today: {hours}h / {MAX_DAILY_HOURS}h
              </p>
              <div className="mt-3">
                <EditButton onClick={() => setEditing(employee)} />
              </div>
            </article>
          )
        })}
      </div>

      {editing ? (
        <EmployeeFormModal
          employee={editing}
          onCancel={() => setEditing(null)}
          onSave={async (values) => {
            await onSave(editing.id, values)
            setEditing(null)
          }}
        />
      ) : null}
      {creating ? (
        <EmployeeFormModal
          employee={null}
          onCancel={() => setCreating(false)}
          onSave={async (values) => {
            await onCreate(values)
            setCreating(false)
          }}
        />
      ) : null}
    </div>
  )
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
    >
      Edit
    </button>
  )
}

function EmploymentBadge({ status }: { status: Employee['employmentStatus'] }) {
  const active = status === 'Active'
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
      }`}
    >
      {status}
    </span>
  )
}
