import { Fragment, useMemo, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import type { NormalizedFiling } from '../../types/filing'
import { displayDate } from '../../utils/date'
import {
  category,
  filterFilingRegister,
} from '../../utils/filingRegister'

interface FilingRegisterProps {
  filings: NormalizedFiling[]
}

function originalJson(filing: NormalizedFiling) {
  const {
    normalizedDate: _normalizedDate,
    dateFormat: _dateFormat,
    revenueInr: _revenueInr,
    profitInr: _profitInr,
    cleaning: _cleaning,
    ...original
  } = filing
  return original
}

export function FilingRegister({ filings }: FilingRegisterProps) {
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc')
  const [expanded, setExpanded] = useState<string | null>(null)
  const duplicateIds = useMemo(() => {
    const counts = new Map<string, number>()
    filings.forEach((filing) => counts.set(filing.id, (counts.get(filing.id) ?? 0) + 1))
    return new Set([...counts.entries()].filter(([, count]) => count > 1).map(([id]) => id))
  }, [filings])
  const years = [...new Set(filings.map((filing) => filing.financial_year).filter((value): value is string => Boolean(value)))].sort()
  const categories = [...new Set(filings.map((filing) => category(filing.form)))].sort()
  const visible = filterFilingRegister(
    filings,
    query,
    year,
    categoryFilter,
    direction,
  )

  return (
    <section id="filings" className="panel rounded-2xl p-5 sm:p-6">
      <div className="mb-5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-400">Filing register</div>
        <h2 className="mt-2 text-lg font-semibold text-white">Original MCA filing records</h2>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_160px_160px_120px]">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input aria-label="Search filing ID or type" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ID or filing type..." className="h-10 w-full rounded-xl border border-slate-700/60 bg-navy-950 pl-9 pr-3 text-xs text-slate-100 outline-none focus:border-cyan-400/60" />
        </div>
        <select aria-label="Filter by financial year" value={year} onChange={(event) => setYear(event.target.value)} className="h-10 rounded-xl border border-slate-700/60 bg-navy-950 px-3 text-xs text-slate-300">
          <option value="all">All financial years</option>
          {years.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select aria-label="Filter by filing category" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-10 rounded-xl border border-slate-700/60 bg-navy-950 px-3 text-xs text-slate-300">
          <option value="all">All categories</option>
          {categories.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <button type="button" onClick={() => setDirection((value) => value === 'asc' ? 'desc' : 'asc')} className="h-10 rounded-xl border border-slate-700/60 bg-navy-900 px-3 text-xs text-slate-300">
          Date {direction === 'asc' ? '↑' : '↓'}
        </button>
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-700/50 text-[10px] uppercase tracking-[0.12em] text-slate-500">
            <tr><th className="px-3 py-3">Filing ID</th><th>Type</th><th>Filing date</th><th>Financial year</th><th>Category</th><th /></tr>
          </thead>
          <tbody>
            {visible.map((filing) => {
              const key = `${filing.id}-${filing.filed}-${filing.form}`
              const isOpen = expanded === key
              return (
                <Fragment key={key}>
                    <tr className="border-b border-slate-700/30 align-top hover:bg-navy-800/40">
                      <td className="px-3 py-3"><span className={`font-medium ${duplicateIds.has(filing.id) ? 'text-amber-300' : 'text-cyan-300'}`}>{filing.id}{duplicateIds.has(filing.id) && <span className="ml-2 text-[9px] uppercase">Duplicate</span>}</span></td>
                      <td className="py-3 text-slate-300">{filing.form}{filing.note?.toLowerCase().includes('revised') && <span className="ml-2 text-[9px] uppercase text-purple-300">Revised</span>}{filing.cleaning && <span className="ml-2 text-[9px] uppercase text-amber-300">Corrected (assumed crores)</span>}</td>
                      <td className="py-3 text-slate-400">{displayDate(filing.normalizedDate)}</td>
                      <td className="py-3 text-slate-400">{filing.financial_year ?? '—'}</td>
                      <td className="py-3 text-slate-500">{category(filing.form)}</td>
                      <td className="py-3 pr-3"><button type="button" aria-expanded={isOpen} aria-label={`${isOpen ? 'Collapse' : 'Expand'} filing ${filing.id}`} onClick={() => setExpanded(isOpen ? null : key)}><ChevronDown size={14} className={`text-slate-500 transition ${isOpen ? 'rotate-180' : ''}`} /></button></td>
                    </tr>
                    {isOpen && <tr><td colSpan={6} className="p-0">{filing.cleaning && <div className="mx-3 mb-2 rounded-lg border border-amber-300/20 bg-amber-300/[0.04] p-3 text-[11px] leading-5 text-amber-200">Corrected (assumed crores): original {filing.cleaning.originalRevenue} lakhs revenue / {filing.cleaning.originalProfit} lakhs profit. Calculations use 8.91 crore revenue / 0.77 crore profit.</div>}<pre className="mx-3 mb-3 overflow-x-auto rounded-lg border border-slate-700/40 bg-navy-950 p-3 text-[11px] leading-5 text-slate-300">{JSON.stringify(originalJson(filing), null, 2)}</pre></td></tr>}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="grid gap-3 md:hidden">
        {visible.map((filing) => {
          const key = `${filing.id}-${filing.filed}-${filing.form}`
          const isOpen = expanded === key
          return (
            <article key={key} className="rounded-xl border border-slate-700/40 bg-navy-900/50 p-4">
              <button type="button" aria-expanded={isOpen} aria-label={`${isOpen ? 'Collapse' : 'Expand'} filing ${filing.id}`} onClick={() => setExpanded(isOpen ? null : key)} className="w-full text-left">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className={`text-xs font-semibold ${duplicateIds.has(filing.id) ? 'text-amber-300' : 'text-cyan-300'}`}>{filing.id}{duplicateIds.has(filing.id) && ' · Duplicate'}</div>
                    <div className="mt-2 text-sm text-slate-100">{filing.form}{filing.note?.toLowerCase().includes('revised') && ' · Revised'}{filing.cleaning && ' · Corrected (assumed crores)'}</div>
                  </div>
                  <ChevronDown size={15} className={`text-slate-500 transition ${isOpen ? 'rotate-180' : ''}`} />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                  <span>{displayDate(filing.normalizedDate)}</span>
                  <span>FY {filing.financial_year ?? '—'}</span>
                </div>
              </button>
              {isOpen && <>{filing.cleaning && <div className="mt-3 rounded-lg border border-amber-300/20 bg-amber-300/[0.04] p-3 text-[10px] leading-4 text-amber-200">Corrected (assumed crores): original {filing.cleaning.originalRevenue} lakhs revenue / {filing.cleaning.originalProfit} lakhs profit. Calculations use 8.91 crore revenue / 0.77 crore profit.</div>}<pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-slate-700/40 bg-navy-950 p-3 text-[10px] leading-4 text-slate-300">{JSON.stringify(originalJson(filing), null, 2)}</pre></>}
            </article>
          )
        })}
      </div>
      {!visible.length && <div className="rounded-xl border border-slate-700/40 p-8 text-center text-sm text-slate-500">No filings match the current filters.</div>}
    </section>
  )
}
