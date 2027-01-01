import type { PropsWithChildren } from 'react'
import { TopNavigation } from '../components/dashboard/TopNavigation'

export function DashboardLayout({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-navy-950 text-slate-100">
      <TopNavigation />
      <main className="mx-auto w-full max-w-[1480px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        {children}
      </main>
    </div>
  )
}
