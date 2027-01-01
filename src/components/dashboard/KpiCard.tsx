import type { LucideIcon } from 'lucide-react'

interface KpiCardProps {
  label: string
  value: string
  detail: string
  year: string
  status: string
  icon: LucideIcon
  accent: 'cyan' | 'teal' | 'purple' | 'amber'
  warning?: boolean
}

const accentClasses = {
  cyan: 'text-cyan-400 bg-cyan-400/[0.08]',
  teal: 'text-teal-400 bg-teal-400/[0.08]',
  purple: 'text-purple-400 bg-purple-400/[0.08]',
  amber: 'text-amber-300 bg-amber-300/[0.08]',
}

export function KpiCard({
  label,
  value,
  detail,
  year,
  status,
  icon: Icon,
  accent,
  warning,
}: KpiCardProps) {
  return (
    <article className="kpi-card panel rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
            {label}
          </div>
          <div className="mt-3 text-[clamp(1.45rem,2.4vw,2rem)] font-semibold tracking-tight text-white">
            {value}
          </div>
        </div>
        <div
          className={`grid h-9 w-9 place-items-center rounded-xl ${accentClasses[accent]}`}
        >
          <Icon size={17} />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-700/35 pt-3">
        <div className="text-[11px] text-slate-500">FY {year}</div>
        <span className={`rounded-full border px-2 py-1 text-[9px] font-semibold uppercase ${warning ? 'border-amber-300/30 bg-amber-300/[0.08] text-amber-300' : 'border-slate-700/60 bg-navy-900/70 text-slate-400'}`}>
          {status}
        </span>
      </div>
      <div
        className={`mt-3 text-xs leading-5 ${
          warning ? 'text-amber-300' : 'text-slate-500'
        }`}
      >
        {detail}
      </div>
    </article>
  )
}
