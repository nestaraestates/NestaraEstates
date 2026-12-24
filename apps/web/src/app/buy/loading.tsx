export default function BuyLoading() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 animate-pulse">
      <div className="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900/60">
        <div className="container mx-auto px-4 py-8 max-w-7xl flex justify-between items-end gap-4">
          <div className="space-y-2.5">
            <div className="h-6 w-36 bg-surface-200 dark:bg-surface-800 rounded-full" />
            <div className="h-9 w-64 bg-surface-200 dark:bg-surface-800 rounded-xl" />
            <div className="h-4 w-80 bg-surface-100 dark:bg-surface-800 rounded-md" />
          </div>
          <div className="h-9 w-24 bg-surface-100 dark:bg-surface-800 rounded-full" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-7 max-w-7xl space-y-6">
        <div className="h-28 w-full bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-800" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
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
    </div>
  )
}
