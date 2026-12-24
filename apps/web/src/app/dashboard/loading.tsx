export default function DashboardLoading() {
  return (
    <div className="w-full space-y-6 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-surface-100 dark:border-surface-800">
        <div className="space-y-2">
          <div className="h-3 w-28 bg-surface-200 dark:bg-surface-800 rounded-full" />
          <div className="h-8 w-52 bg-surface-200 dark:bg-surface-800 rounded-xl" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-28 bg-surface-100 dark:bg-surface-800 rounded-xl" />
          <div className="h-10 w-28 bg-surface-100 dark:bg-surface-800 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-surface-200 dark:border-surface-800 overflow-hidden bg-white dark:bg-surface-900"
          >
            <div className="aspect-[4/3] bg-surface-100 dark:bg-surface-800" />
            <div className="p-4 space-y-3">
              <div className="h-6 w-24 bg-surface-200 dark:bg-surface-800 rounded-lg" />
              <div className="h-4 w-4/5 bg-surface-100 dark:bg-surface-800 rounded-md" />
              <div className="h-10 w-full bg-surface-100 dark:bg-surface-800 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
