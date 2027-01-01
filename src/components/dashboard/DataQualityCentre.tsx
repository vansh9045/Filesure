import { useState } from 'react'
import { AlertTriangle, ChevronDown, CircleAlert, Info } from 'lucide-react'
import type { DataAnomaly } from '../../types/filing'

interface DataQualityCentreProps {
  anomalies: DataAnomaly[]
}

const severityStyle = {
  High: 'border-rose-400/25 bg-rose-400/[0.06] text-rose-300',
  Medium: 'border-amber-300/25 bg-amber-300/[0.06] text-amber-300',
  Low: 'border-cyan-400/25 bg-cyan-400/[0.06] text-cyan-300',
}

const severityCard = {
  High: 'border-rose-400/25 bg-rose-400/[0.035]',
  Medium: 'border-amber-300/20 bg-amber-300/[0.025]',
  Low: 'border-slate-700/50 bg-navy-900/40',
}

export function DataQualityCentre({ anomalies }: DataQualityCentreProps) {
  const [open, setOpen] = useState<string | null>(null)
  if (!anomalies.length) {
    return (
      <section id="data-quality" className="panel rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white">Data quality centre</h2>
        <p className="mt-2 text-sm text-slate-500">No anomalies were detected by the current rules.</p>
      </section>
    )
  }
  return (
    <section id="data-quality" className="panel rounded-2xl p-5 sm:p-6">
      <div className="mb-5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-400">
          Data quality centre
        </div>
        <h2 className="mt-2 text-lg font-semibold text-white">Source review findings</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Confirmed duplicates and missing information are separated from suspicious patterns.
        </p>
      </div>
      <div className="grid gap-3">
        {anomalies.map((anomaly) => {
          const isOpen = open === anomaly.id
          return (
            <article key={anomaly.id} className={`rounded-xl border ${severityCard[anomaly.severity]}`}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${anomaly.title}`}
                onClick={() => setOpen(isOpen ? null : anomaly.id)}
                className="w-full p-4 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3">
                    <div className={`mt-0.5 ${anomaly.severity === 'High' ? 'text-rose-300' : anomaly.severity === 'Medium' ? 'text-amber-300' : 'text-slate-400'}`}>
                      {anomaly.type === 'loan-chronology' ? <CircleAlert size={17} /> : <AlertTriangle size={17} />}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-100">{anomaly.title}</div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        Filing IDs: {anomaly.filingIds.length ? anomaly.filingIds.join(', ') : 'None'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2 py-1 text-[9px] font-semibold uppercase ${severityStyle[anomaly.severity]}`}>
                      {anomaly.severity}
                    </span>
                    <ChevronDown size={15} className={`text-slate-500 transition ${isOpen ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </button>
              {isOpen && (
                <div className="grid gap-3 border-t border-slate-700/40 p-4 text-xs leading-5">
                  <div><span className="font-medium text-cyan-300">What was detected:</span> <span className="text-slate-400">{anomaly.detected}</span></div>
                  <div><span className="font-medium text-purple-300">Why it matters:</span> <span className="text-slate-400">{anomaly.matters}</span></div>
                  <div className="flex gap-2"><Info size={14} className="mt-0.5 shrink-0 text-teal-300" /><span><span className="font-medium text-teal-300">How it was handled:</span> <span className="text-slate-400">{anomaly.handled}</span></span></div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
