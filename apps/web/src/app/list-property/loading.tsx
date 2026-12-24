export default function ListPropertyLoading() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 py-10 px-4 animate-pulse">
      <div className="container mx-auto max-w-3xl space-y-7">
        <div className="space-y-2.5">
          <div className="h-6 w-36 bg-surface-200 dark:bg-surface-800 rounded-full" />
          <div className="h-9 w-64 bg-surface-200 dark:bg-surface-800 rounded-xl" />
          <div className="h-4 w-80 bg-surface-100 dark:bg-surface-800 rounded-md" />
        </div>
        <div className="h-2 w-full bg-surface-200 dark:bg-surface-800 rounded-full" />
        <div className="h-[460px] w-full rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800" />
      </div>
    </div>
  )
}
