import { useState, type FormEvent } from 'react'
import { Building2, CheckCircle2, Menu, Search, X } from 'lucide-react'
import { NAV_LINKS } from '../../constants/dashboard'

export function TopNavigation() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalized = query.trim().toLowerCase()
    setStatus(
      normalized &&
        'tarangini packaging private limited'.includes(normalized)
        ? 'Current dataset: Tarangini Packaging Private Limited'
        : 'No matching company in this dataset',
    )
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-700/40 bg-navy-950/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1500px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#overview" className="flex shrink-0 items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400 text-navy-950 shadow-[0_0_24px_rgba(34,211,238,0.24)]">
            <Building2 size={20} strokeWidth={2.2} />
          </span>
          <span>
            <span className="block text-[17px] font-semibold tracking-tight text-white">
              FileSure
            </span>
            <span className="block text-[9px] font-medium uppercase tracking-[0.18em] text-cyan-400">
              Company Intelligence
            </span>
          </span>
        </a>

        <form
          onSubmit={submitSearch}
          className="hidden min-w-0 flex-1 md:block md:max-w-[360px]"
        >
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search company"
              placeholder="Search company..."
              className="h-10 w-full rounded-xl border border-slate-700/60 bg-navy-900/80 pl-9 pr-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-400/60"
            />
          </div>
        </form>

        <nav className="ml-auto hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-navy-800 hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 rounded-lg border border-teal-400/20 bg-teal-400/[0.06] px-3 py-2 text-[11px] font-medium text-teal-300 xl:flex">
          <CheckCircle2 size={14} />
          Demo dataset loaded
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          className="ml-auto grid h-10 w-10 place-items-center rounded-xl border border-slate-700/60 bg-navy-900 text-slate-300 xl:hidden"
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {status && (
        <div role="status" className="border-t border-slate-700/30 px-4 py-2 text-center text-xs text-cyan-300">
          {status}
        </div>
      )}

      {open && (
        <div className="border-t border-slate-700/40 bg-navy-900 px-4 py-4 xl:hidden">
          <form onSubmit={submitSearch} className="mb-3">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search company"
                placeholder="Search company..."
                className="h-10 w-full rounded-xl border border-slate-700/60 bg-navy-950 pl-9 pr-3 text-sm text-slate-100 outline-none"
              />
            </div>
          </form>
          <nav className="grid gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-navy-800"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  )
}
