import type { ShiftStatus } from '../types'

const styles: Record<ShiftStatus, string> = {
  Confirmed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100',
  'Replacement needed': 'bg-amber-50 text-amber-800 ring-1 ring-amber-100',
  'Manager action required': 'bg-red-50 text-red-700 ring-1 ring-red-100',
}

export function StatusBadge({ status }: { status: ShiftStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  )
}
