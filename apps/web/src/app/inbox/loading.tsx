export default function InboxLoading() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 animate-pulse">
      <div className="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900/50">
        <div className="container mx-auto px-4 py-7 max-w-5xl flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-surface-200 dark:bg-surface-800" />
          <div className="space-y-2">
            <div className="h-5 w-36 bg-surface-200 dark:bg-surface-800 rounded-full" />
            <div className="h-8 w-52 bg-surface-200 dark:bg-surface-800 rounded-xl" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-7 max-w-5xl space-y-6">
        <div className="grid grid-cols-2 gap-3.5">
          <div className="h-14 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800" />
          <div className="h-14 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800" />
        </div>
        <div className="h-64 rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800 p-6 space-y-4">
          <div className="h-6 w-48 bg-surface-200 dark:bg-surface-800 rounded-lg" />
          <div className="h-24 w-full bg-surface-100 dark:bg-surface-800 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
