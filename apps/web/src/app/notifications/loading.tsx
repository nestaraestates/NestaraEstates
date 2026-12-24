export default function NotificationsLoading() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 animate-pulse">
      <div className="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900/50">
        <div className="container mx-auto px-4 py-7 max-w-3xl flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-surface-200 dark:bg-surface-800" />
          <div className="space-y-2">
            <div className="h-5 w-28 bg-surface-200 dark:bg-surface-800 rounded-full" />
            <div className="h-8 w-44 bg-surface-200 dark:bg-surface-800 rounded-xl" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-7 max-w-3xl">
        <div className="rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 p-5 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-surface-100 dark:bg-surface-800" />
          ))}
        </div>
      </div>
    </div>
  )
}
