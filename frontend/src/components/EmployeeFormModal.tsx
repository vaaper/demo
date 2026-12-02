import { useState, type FormEvent } from 'react'
import type { EmployeeUpdate } from '../services/api'
import type { Employee, EmploymentStatus, Skill } from '../types'

const skills: Skill[] = [
  'General cleaning',
  'Floor maintenance',
  'Window cleaning',
  'Deep cleaning',
]

const statuses: EmploymentStatus[] = ['Active', 'On leave']

interface EmployeeFormModalProps {
  employee: Employee | null
  onCancel: () => void
  onSave: (values: EmployeeUpdate) => Promise<void>
}

export function EmployeeFormModal({ employee, onCancel, onSave }: EmployeeFormModalProps) {
  const creating = employee === null
  const [name, setName] = useState(employee?.name ?? '')
  const [initials, setInitials] = useState(employee?.initials ?? '')
  const [selectedSkills, setSelectedSkills] = useState<Skill[]>(employee?.skills ?? [])
  const [employmentStatus, setEmploymentStatus] = useState<EmploymentStatus>(
    employee?.employmentStatus ?? 'Active',
  )
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  function toggleSkill(skill: Skill) {
    setSelectedSkills((current) =>
      current.includes(skill) ? current.filter((item) => item !== skill) : [...current, skill],
    )
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (selectedSkills.length === 0) {
      setError('At least one skill is required.')
      return
    }

    setSaving(true)
    setError(null)
    try {
      await onSave({
        name,
        initials,
        skills: selectedSkills,
        availableFrom: employee?.availableFrom ?? '00:00',
        availableTo: employee?.availableTo ?? '23:59',
        employmentStatus,
      })
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : creating
            ? 'Could not create the person.'
            : 'Could not update the employee.',
      )
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-semibold text-slate-900">
          {creating ? 'Create person' : 'Edit employee'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {creating ? 'The new person is saved to the database.' : 'Changes are saved to the database.'}
        </p>

        <label className="mt-5 block text-sm font-medium text-slate-700" htmlFor="employee-name">
          Name
        </label>
        <input
          id="employee-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-navy-900/20"
        />

        <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor="employee-initials">
          Initials
        </label>
        <input
          id="employee-initials"
          value={initials}
          onChange={(event) => setInitials(event.target.value)}
          required
          maxLength={8}
          className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-navy-900/20"
        />

        <fieldset className="mt-4">
          <legend className="text-sm font-medium text-slate-700">Skills</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {skills.map((skill) => (
              <label key={skill} className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={selectedSkills.includes(skill)}
                  onChange={() => toggleSkill(skill)}
                />
                {skill}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor="employee-status">
          Status
        </label>
        <select
          id="employee-status"
          value={employmentStatus}
          onChange={(event) => setEmploymentStatus(event.target.value as EmploymentStatus)}
          className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-navy-900/20"
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border-2 border-blue-600 bg-white px-5 py-3 text-base font-semibold text-blue-700 hover:bg-blue-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-3 text-base font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {saving ? 'Saving…' : creating ? 'Create' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  )
}
