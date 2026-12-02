import { useState, type FormEvent } from 'react'
import type { CreateShiftRequest } from '../services/api'
import { todayIso } from '../services/time'
import type { Skill } from '../types'

const skills: Skill[] = [
  'General cleaning',
  'Floor maintenance',
  'Window cleaning',
  'Deep cleaning',
]

interface ShiftFormModalProps {
  onCancel: () => void
  onSave: (values: CreateShiftRequest) => Promise<void>
}

export function ShiftFormModal({ onCancel, onSave }: ShiftFormModalProps) {
  const [date, setDate] = useState(todayIso)
  const [startTime, setStartTime] = useState('08:00')
  const [endTime, setEndTime] = useState('12:00')
  const [location, setLocation] = useState('')
  const [selectedSkills, setSelectedSkills] = useState<Skill[]>([])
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
        date,
        startTime,
        endTime,
        location,
        requiredSkills: selectedSkills,
      })
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not create the shift.')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-semibold text-slate-900">Create shift</h2>
        <p className="mt-1 text-sm text-slate-500">
          The shift is saved without an assigned employee. Use Assign employee to cover it.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-slate-700" htmlFor="shift-date">
              Date
            </label>
            <input
              id="shift-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-navy-900/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700" htmlFor="shift-start">
              Start
            </label>
            <input
              id="shift-start"
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-navy-900/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700" htmlFor="shift-end">
              End
            </label>
            <input
              id="shift-end"
              type="time"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-navy-900/20"
            />
          </div>
        </div>

        <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor="shift-location">
          Location
        </label>
        <input
          id="shift-location"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          required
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
            {saving ? 'Saving…' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  )
}
