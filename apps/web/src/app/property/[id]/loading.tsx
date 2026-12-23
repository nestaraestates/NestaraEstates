export default function PropertyLoading() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl animate-pulse">
      <div className="h-6 w-40 bg-surface-200 dark:bg-surface-800 rounded-full mb-4" />
      <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
        <div>
          <div className="h-10 w-80 sm:w-96 bg-surface-200 dark:bg-surface-800 rounded-xl mb-2" />
          <div className="h-5 w-60 bg-surface-100 dark:bg-surface-900 rounded-lg" />
        </div>
        <div className="h-12 w-44 bg-surface-200 dark:bg-surface-800 rounded-xl" />
      </div>

      <div className="h-[420px] w-full bg-surface-100 dark:bg-surface-900 rounded-2xl mb-8" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="h-28 bg-surface-100 dark:bg-surface-900 rounded-2xl" />
          <div className="h-44 bg-surface-100 dark:bg-surface-900 rounded-2xl" />
        </div>
        <div className="space-y-6">
          <div className="h-64 bg-surface-100 dark:bg-surface-900 rounded-2xl" />
        </div>
      </div>
    </div>
  )
}
