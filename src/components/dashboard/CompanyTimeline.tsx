import { useState } from 'react'
import {
  Building2,
  CalendarDays,
  ChevronDown,
  FileText,
  Landmark,
  ReceiptText,
  Share2,
  UserMinus,
  UserPlus,
} from 'lucide-react'
import type { CompanyEvent, EventCategory } from '../../types/filing'
import { displayDate } from '../../utils/date'

interface CompanyTimelineProps {
  events: CompanyEvent[]
}

function originalJson(filing: CompanyEvent['filing']) {
  const {
    normalizedDate: _normalizedDate,
    dateFormat: _dateFormat,
    revenueInr: _revenueInr,
    profitInr: _profitInr,
    ...original
  } = filing
  return original
}

const categoryStyle: Record<
  EventCategory,
  { icon: typeof Building2; accent: string; border: string }
> = {
  Incorporation: { icon: Building2, accent: 'text-cyan-400', border: 'border-cyan-400/30' },
  Accounts: { icon: ReceiptText, accent: 'text-teal-400', border: 'border-teal-400/30' },
  'Annual return': { icon: FileText, accent: 'text-purple-400', border: 'border-purple-400/30' },
  'Share allotment': { icon: Share2, accent: 'text-cyan-300', border: 'border-cyan-300/30' },
  'Loan registration': { icon: Landmark, accent: 'text-amber-300', border: 'border-amber-300/30' },
  'Loan repayment': { icon: Landmark, accent: 'text-teal-300', border: 'border-teal-300/30' },
  'Director joined': { icon: UserPlus, accent: 'text-purple-300', border: 'border-purple-300/30' },
  'Director left': { icon: UserMinus, accent: 'text-rose-300', border: 'border-rose-300/30' },
}

export function CompanyTimeline({ events }: CompanyTimelineProps) {
  const [expanded, setExpanded] = useState<string | null>(null)
  if (!events.length) {
    return (
      <section id="journey" className="panel rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white">Company timeline</h2>
        <p className="mt-2 text-sm text-slate-500">No supported corporate events were found in the source.</p>
      </section>
    )
  }
  return (
    <section id="journey" className="panel rounded-2xl p-5 sm:p-6">
      <div className="mb-6">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-400">
          Company journey
        </div>
        <h2 className="mt-2 text-lg font-semibold text-white">Chronological filing timeline</h2>
        <p className="mt-1 text-xs text-slate-500">Original filing IDs and source dates are preserved.</p>
      </div>
      <div className="relative">
        <div className="absolute bottom-2 left-[17px] top-2 w-px bg-slate-700/60" />
        <div className="grid gap-4">
          {events.map((event) => {
            const style = categoryStyle[event.category]
            const Icon = style.icon
            const isOpen = expanded === event.id
            return (
              <article key={event.id} className="relative pl-12">
                <div className={`absolute left-0 top-3 grid h-9 w-9 place-items-center rounded-xl border bg-navy-900 ${style.border} ${style.accent}`}>
                  <Icon size={16} />
                </div>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${event.category} filing ${event.filingId}`}
                  onClick={() => setExpanded(isOpen ? null : event.id)}
                  className="w-full rounded-xl border border-slate-700/40 bg-navy-900/50 p-4 text-left transition hover:border-slate-600"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${style.accent}`}>
                        {event.category}
                      </div>
                      <div className="mt-2 text-sm font-medium text-slate-100">{event.explanation}</div>
                    </div>
                    <ChevronDown size={16} className={`text-slate-500 transition ${isOpen ? 'rotate-180' : ''}`} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1.5"><CalendarDays size={12} />{displayDate(event.date)}</span>
                    <span>Filing ID {event.filingId}</span>
                    <span>Original date {event.originalDate}</span>
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-2 rounded-xl border border-slate-700/40 bg-navy-950 p-4">
                    <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Original filing JSON
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap break-words text-[11px] leading-5 text-slate-300">
                      {JSON.stringify(originalJson(event.filing), null, 2)}
                    </pre>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
