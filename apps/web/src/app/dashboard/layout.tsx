import type { Metadata } from 'next'
import { Suspense } from 'react'
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: {
    index: false,
    follow: false,
  },
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="container mx-auto px-4 py-8 flex flex-col md:flex-row gap-6 max-w-7xl">
        <Suspense fallback={<div className="w-full md:w-72 h-96 bg-surface-200/70 dark:bg-surface-800 animate-pulse rounded-2xl" />}>
          <DashboardSidebar />
        </Suspense>

        <main className="flex-1 min-w-0">
          <ArchitecturalPanel elevation="2" className="p-5 sm:p-7 min-h-[360px]">
            {children}
          </ArchitecturalPanel>
        </main>
      </div>
    </div>
  )
}
