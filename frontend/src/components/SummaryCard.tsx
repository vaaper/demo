import type { LucideIcon } from 'lucide-react'

interface SummaryCardProps {
  title: string
  value: number
  hint: string
  icon: LucideIcon
  tone?: 'default' | 'success' | 'warning' | 'danger'
}

const toneStyles = {
  default: 'bg-navy-900/5 text-navy-900',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
}

export function SummaryCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = 'default',
}: SummaryCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
          <p className="mt-1 text-xs text-slate-500">{hint}</p>
        </div>
        <span className={`rounded-xl p-2.5 ${toneStyles[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </article>
  )
}
