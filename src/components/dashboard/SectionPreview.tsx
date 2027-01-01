import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'

interface SectionPreviewProps {
  id: string
  title: string
  description: string
  icon: LucideIcon
  items: Array<{ label: string; value: number | string }>
  stage: string
}

export function SectionPreview({
  id,
  title,
  description,
  icon: Icon,
  items,
  stage,
}: SectionPreviewProps) {
  return (
    <section id={id} className="panel rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-400/[0.08] text-cyan-400">
          <Icon size={18} />
        </div>
        <span className="rounded-full border border-slate-700/60 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-500">
          {stage}
        </span>
      </div>
      <h2 className="mt-4 text-base font-semibold text-white">{title}</h2>
      <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
      <div className="mt-5 grid gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-lg border border-slate-700/40 bg-navy-900/50 px-3 py-2.5"
          >
            <span className="text-[11px] text-slate-400">{item.label}</span>
            <span className="text-xs font-semibold text-slate-200">
              {item.value}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-1 text-[11px] font-medium text-cyan-400">
        Full module in next stage
        <ArrowUpRight size={12} />
      </div>
    </section>
  )
}
