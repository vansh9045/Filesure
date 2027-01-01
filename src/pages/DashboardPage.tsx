import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  CircleDollarSign,
  TrendingUp,
} from 'lucide-react'
import { lazy, Suspense } from 'react'
import { CompanyOverview } from '../components/dashboard/CompanyOverview'
import { KpiCard } from '../components/dashboard/KpiCard'
import { useFilings } from '../hooks/useFilings'
import {
  generateCompanyEvents,
  generateCompanyStory,
  getDataAnomalies,
  getFinancialInsights,
  getFinancialSeries,
  getLatestFinancials,
  normalizeFilings,
} from '../services/filingService'
import { formatLakh, formatPercentOne } from '../utils/financial'

const FinancialPerformance = lazy(() =>
  import('../components/dashboard/FinancialPerformance').then((module) => ({
    default: module.FinancialPerformance,
  })),
)
const CompanyTimeline = lazy(() =>
  import('../components/dashboard/CompanyTimeline').then((module) => ({
    default: module.CompanyTimeline,
  })),
)
const DataQualityCentre = lazy(() =>
  import('../components/dashboard/DataQualityCentre').then((module) => ({
    default: module.DataQualityCentre,
  })),
)
const FilingRegister = lazy(() =>
  import('../components/dashboard/FilingRegister').then((module) => ({
    default: module.FilingRegister,
  })),
)

function SectionFallback({ label }: { label: string }) {
  return (
    <div className="panel min-h-[180px] animate-pulse rounded-2xl p-6">
      <div className="h-2.5 w-24 rounded-full bg-slate-700/60" />
      <div className="mt-4 h-5 w-52 rounded-full bg-slate-700/50" />
      <div className="mt-6 h-24 rounded-xl bg-slate-800/40" />
      <span className="sr-only">Loading {label}</span>
    </div>
  )
}

export function DashboardPage() {
  const { company, filings } = useFilings()
  const normalized = normalizeFilings(filings)
  const series = getFinancialSeries(normalized)
  const latest = getLatestFinancials(series)
  const insights = getFinancialInsights(series)
  const anomalies = getDataAnomalies(normalized)
  const events = generateCompanyEvents(normalized)
  const story = generateCompanyStory(company, normalized)
  const incorporation = normalized.find(
    (filing) => filing.form === 'Incorporation',
  )
  const directors = incorporation?.directors ?? []
  const uniqueIds = new Set(normalized.map((filing) => filing.id)).size
  const accountCount = normalized.filter(
    (filing) => filing.form === 'Accounts',
  ).length
  const latestYear = latest?.financialYear ?? 'Unavailable'
  const latestRevenue =
    latest?.revenueInr !== undefined
      ? formatLakh(latest.revenueInr / 100_000)
      : 'Unavailable'
  const latestProfit =
    latest?.profitInr !== undefined
      ? formatLakh(latest.profitInr / 100_000)
      : 'Unavailable'
  const margin =
    latest?.margin === null || latest?.margin === undefined
      ? 'Unavailable'
      : `${formatPercentOne(latest.margin)}%`
  const growth =
    latest?.growth === null || latest?.growth === undefined
      ? 'Unavailable'
      : `${formatPercentOne(latest.growth)}%`
  const exceptionalGrowth = latest?.unusualMovement ?? false
  const qualityHighlights = [
    ['Duplicate IDs', anomalies.filter((item) => item.type === 'duplicate').length],
    ['Revised accounts', anomalies.filter((item) => item.type === 'revised').length],
    ['Missing FYs', anomalies.filter((item) => item.type === 'missing-year').length],
    ['Chronology flags', anomalies.filter((item) => item.type === 'loan-chronology').length],
    ['Assumed corrections', anomalies.filter((item) => item.type === 'cleaning-correction').length],
  ]

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex items-center justify-between gap-4 px-1">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-400">
            FileSure intelligence workspace
          </div>
          <h1 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Company intelligence dashboard
          </h1>
        </div>
        <div className="hidden items-center gap-2 rounded-lg border border-slate-700/50 bg-navy-900/70 px-3 py-2 text-[11px] text-slate-400 sm:flex">
          <CalendarClock size={13} className="text-teal-400" />
          Source: attached filings.json
        </div>
      </div>

      <CompanyOverview
        company={company}
        incorporationDate={incorporation?.normalizedDate ?? null}
        directors={directors}
        filingCount={normalized.length}
        accountCount={accountCount}
        revisedCount={normalized.filter(
          (filing) =>
            filing.form === 'Accounts' &&
            filing.note?.toLowerCase().includes('revised'),
        ).length}
        uniqueIdCount={uniqueIds}
        latestYear={latestYear}
        latestRevenue={latestRevenue}
        latestProfit={latestProfit}
        margin={margin}
        growth={growth}
        story={story.summary}
      />

      {latest && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Latest revenue" value={latestRevenue} year={latest.financialYear} detail="Reported revenue" icon={CircleDollarSign} accent="cyan" status="Reported" />
          <KpiCard label="Latest profit" value={latestProfit} year={latest.financialYear} detail="Reported profit" icon={TrendingUp} accent="teal" status="Reported" />
          <KpiCard label="Profit margin" value={margin} year={latest.financialYear} detail="Reported profit ÷ reported revenue" icon={BarChart3} accent="purple" status="Calculated" />
          <KpiCard label="Revenue growth" value={growth} year={latest.financialYear} detail={exceptionalGrowth ? 'Exceptional increase requiring review' : 'Compared with previous available positive revenue'} icon={AlertTriangle} accent="amber" warning={exceptionalGrowth} status={exceptionalGrowth ? 'Exceptional' : 'Calculated'} />
        </section>
      )}

      <section className="panel rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300">Source review</div>
            <h2 className="mt-1 text-sm font-medium text-slate-100">Data quality warnings requiring attention</h2>
          </div>
          <a href="#data-quality" className="rounded-lg border border-slate-700/60 px-3 py-2 text-[11px] font-medium text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.05]">
            Open data quality centre
          </a>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {qualityHighlights.map(([label, value]) => (
            <div key={String(label)} className="rounded-xl border border-slate-700/40 bg-navy-900/60 px-3 py-3">
              <div className="text-lg font-semibold text-amber-300">{value}</div>
              <div className="mt-1 text-[10px] text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <Suspense fallback={<SectionFallback label="financial performance" />}>
        <FinancialPerformance data={series} insights={insights} />
      </Suspense>
      <Suspense fallback={<SectionFallback label="company timeline" />}>
        <CompanyTimeline events={events} />
      </Suspense>
      <Suspense fallback={<SectionFallback label="data quality centre" />}>
        <DataQualityCentre anomalies={anomalies} />
      </Suspense>
      <Suspense fallback={<SectionFallback label="filing register" />}>
        <FilingRegister filings={normalized} />
      </Suspense>
    </div>
  )
}
