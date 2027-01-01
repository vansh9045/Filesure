import { Building2, CalendarDays, Landmark, Users } from 'lucide-react'
import { displayDate } from '../../utils/date'

interface CompanyOverviewProps {
  company: string
  incorporationDate: string | null
  directors: string[]
  filingCount: number
  accountCount: number
  revisedCount: number
  uniqueIdCount: number
  latestYear: string
  latestRevenue: string
  latestProfit: string
  margin: string
  growth: string
  story: string
}

export function CompanyOverview({
  company,
  incorporationDate,
  directors,
  filingCount,
  accountCount,
  revisedCount,
  uniqueIdCount,
  latestYear,
  latestRevenue,
  latestProfit,
  margin,
  growth,
  story,
}: CompanyOverviewProps) {
  const stats = [
    ['Filing records', filingCount],
    ['Unique filing IDs', uniqueIdCount],
    ['Account filings', accountCount],
    ['Revised accounts', revisedCount],
  ]
  const latestStats = [
    ['Latest FY', latestYear],
    ['Latest revenue', latestRevenue],
    ['Latest profit', latestProfit],
    ['Profit margin', margin],
    ['Revenue growth', growth],
  ]
  return (
    <section id="overview" className="panel rounded-2xl p-5 sm:p-6">
      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-400">
            <Building2 size={14} /> Company overview
          </div>
          <h1 className="max-w-3xl text-2xl font-semibold tracking-tight text-white sm:text-3xl">{company}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            MCA filing intelligence for the loaded demo dataset. CIN and company status are not present in the source and are intentionally not shown.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-navy-900/70 px-3 py-2 text-xs text-slate-300">
              <CalendarDays size={14} className="text-cyan-400" /> Incorporated {displayDate(incorporationDate)}
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-navy-900/70 px-3 py-2 text-xs text-slate-300">
              <Users size={14} className="text-purple-400" /> {directors.length} directors at incorporation
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {stats.map(([label, value]) => (
            <div key={String(label)} className="rounded-xl border border-slate-700/40 bg-navy-900/60 p-4">
              <div className="text-xl font-semibold text-white">{value}</div>
              <div className="mt-1 text-[11px] text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {latestStats.map(([label, value]) => (
          <div key={label} className="min-w-0 rounded-xl border border-slate-700/40 bg-navy-900/60 p-3">
            <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
            <div className="mt-2 break-words text-sm font-medium text-slate-100">{value}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.035] p-4">
        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-300">Deterministic company story</div>
        <p className="mt-2 text-xs leading-5 text-slate-400">{story}</p>
      </div>

      <div className="mt-6 border-t border-slate-700/40 pt-5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <Landmark size={14} className="text-teal-400" /> Directors at incorporation
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {directors.map((director) => (
            <span key={director} className="rounded-full border border-slate-700/60 bg-navy-800/60 px-3 py-1.5 text-xs text-slate-300">
              {director}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
