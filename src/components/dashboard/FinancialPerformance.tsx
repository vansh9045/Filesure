import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { FinancialInsights, FinancialPoint } from '../../types/filing'
import { formatLakh, formatPercentOne } from '../../utils/financial'

interface FinancialPerformanceProps {
  data: FinancialPoint[]
  insights: FinancialInsights
}

const tooltipStyle = {
  background: '#0d1425',
  border: '1px solid rgba(148,163,184,0.18)',
  borderRadius: '10px',
  color: '#e2e8f0',
  fontSize: '12px',
}

function LossDot({
  cx,
  cy,
  value,
}: {
  cx?: number
  cy?: number
  value?: number
}) {
  if (cx === undefined || cy === undefined || value === undefined) return null
  const loss = value < 0
  return (
    <circle
      cx={cx}
      cy={cy}
      r={3.2}
      fill="#080d1b"
      stroke={loss ? '#fb7185' : '#2dd4bf'}
      strokeWidth={2}
    />
  )
}

export function FinancialPerformance({
  data,
  insights,
}: FinancialPerformanceProps) {
  const [showRevenue, setShowRevenue] = useState(true)
  const [showProfit, setShowProfit] = useState(true)
  const missingYears = data.filter(
    (point) => point.revenueLakh === null && point.profitLakh === null,
  )
  return (
    <section id="financials" className="panel rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-400">
            Financial performance
          </div>
          <h2 className="mt-2 text-lg font-semibold text-white">Revenue and profit analysis</h2>
          <p className="mt-1 text-xs text-slate-500">
            Reported values converted to INR lakh. Missing years remain gaps.
          </p>
        </div>
        <div className="flex gap-2 text-[11px]">
          <button type="button" onClick={() => setShowRevenue((value) => !value)} className={`rounded-lg border px-3 py-2 ${showRevenue ? 'border-cyan-400/30 bg-cyan-400/[0.08] text-cyan-300' : 'border-slate-700/60 text-slate-500'}`}>
            Revenue
          </button>
          <button type="button" onClick={() => setShowProfit((value) => !value)} className={`rounded-lg border px-3 py-2 ${showProfit ? 'border-teal-400/30 bg-teal-400/[0.08] text-teal-300' : 'border-slate-700/60 text-slate-500'}`}>
            Profit
          </button>
        </div>
      </div>

      {missingYears.length > 0 && (
        <div className="mb-4 rounded-lg border border-amber-300/20 bg-amber-300/[0.04] px-3 py-2 text-[11px] text-amber-200">
          Missing account data: {missingYears.map((point) => point.financialYear).join(', ')}. These years are not zero.
        </div>
      )}

      {data.some((point) => point.revenueGrowthNote) && (
        <div className="mb-4 grid gap-2">
          {data
            .filter((point) => point.revenueGrowthNote)
            .map((point) => (
              <div
                key={point.financialYear}
                className="rounded-lg border border-amber-300/20 bg-amber-300/[0.04] px-3 py-2 text-[11px] text-amber-200"
              >
                FY {point.financialYear}: {point.revenueGrowthNote}
              </div>
            ))}
        </div>
      )}

      {showRevenue && (
        <div className="mb-8">
          <div className="mb-3 text-xs font-medium text-cyan-300">Annual revenue · INR lakh</div>
          <div role="img" aria-label="Annual revenue in INR lakh" className="chart-shell h-[280px] w-full rounded-xl p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart accessibilityLayer data={data} margin={{ top: 10, right: 12, bottom: 8, left: -10 }}>
                <defs>
                  <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.32} />
                    <stop offset="82%" stopColor="#22d3ee" stopOpacity={0.015} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.10)" vertical={false} />
                <XAxis dataKey="financialYear" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} labelFormatter={(label) => `FY ${label}`} formatter={(value) => [formatLakh(Number(value)), 'Revenue']} />
                <Area type="monotone" dataKey="revenueLakh" stroke="#22d3ee" strokeWidth={2.4} fill="url(#revenueArea)" dot={{ r: 3, fill: '#080d1b', stroke: '#22d3ee', strokeWidth: 2 }} activeDot={{ r: 5, fill: '#22d3ee', stroke: '#080d1b', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 text-xs font-medium text-teal-300">Revenue growth · percentage · amber bars require review</div>
          <div role="img" aria-label="Revenue growth percentage" className="chart-shell h-[180px] w-full rounded-xl p-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={data} margin={{ top: 10, right: 12, bottom: 8, left: -10 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.10)" vertical={false} />
                <XAxis dataKey="financialYear" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(value) => `${formatPercentOne(Number(value))}%`} />
                <ReferenceLine y={0} stroke="#475569" />
                <Tooltip contentStyle={tooltipStyle} labelFormatter={(label) => `FY ${label}`} formatter={(value) => [`${formatPercentOne(Number(value))}%`, 'Revenue growth']} />
                <Bar dataKey="revenueGrowth" radius={[4, 4, 0, 0]}>
                  {data.map((point) => (
                    <Cell
                      key={point.financialYear}
                      fill={
                        point.revenueGrowth !== null &&
                        Math.abs(point.revenueGrowth) > 1_000
                          ? '#f59e0b'
                          : '#2dd4bf'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {showProfit && (
        <div className="mb-8">
          <div className="mb-3 text-xs font-medium text-teal-300">Annual profit · INR lakh</div>
          <div role="img" aria-label="Annual profit in INR lakh with zero reference line" className="chart-shell h-[280px] w-full rounded-xl p-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart accessibilityLayer data={data} margin={{ top: 10, right: 12, bottom: 8, left: -10 }}>
                <CartesianGrid stroke="rgba(148,163,184,0.10)" vertical={false} />
                <XAxis dataKey="financialYear" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={{ stroke: '#334155' }} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <ReferenceLine y={0} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5 4" />
                <Tooltip contentStyle={tooltipStyle} labelFormatter={(label) => `FY ${label}`} formatter={(value) => [formatLakh(Number(value)), 'Profit']} />
                <Line type="monotone" dataKey="profitLakh" stroke="#2dd4bf" strokeWidth={2.4} dot={<LossDot />} activeDot={{ r: 5, fill: '#2dd4bf', stroke: '#080d1b', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ['Highest revenue', insights.highestRevenue ? `${insights.highestRevenue.financialYear} · ${formatLakh(insights.highestRevenue.revenueLakh ?? 0)}` : 'Unavailable'],
          ['Highest profit', insights.highestProfit ? `${insights.highestProfit.financialYear} · ${formatLakh(insights.highestProfit.profitLakh ?? 0)}` : 'Unavailable'],
          ['Loss-making years', insights.lossYears.length ? insights.lossYears.map((point) => point.financialYear).join(', ') : 'None recorded'],
          ['Largest increase', insights.largestIncrease ? `${insights.largestIncrease.financialYear} · ${formatPercentOne(insights.largestIncrease.revenueGrowth ?? 0)}%${insights.largestIncrease.financialYear === '2017-18' ? ' · 2016-17 was a short first year' : ''}` : 'Unavailable'],
          ['Largest decrease', insights.largestDecrease ? `${insights.largestDecrease.financialYear} · ${formatPercentOne(insights.largestDecrease.revenueGrowth ?? 0)}%` : 'Unavailable'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-slate-700/40 bg-navy-900/60 p-3">
            <div className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{label}</div>
            <div className="mt-2 text-xs font-medium leading-5 text-slate-200">{value}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
