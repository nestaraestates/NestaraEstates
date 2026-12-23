export default function Loading() {
  return (
    <div className="flex h-[65vh] w-full items-center justify-center bg-surface-50 dark:bg-surface-950">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
        <p className="text-sm font-medium text-surface-500 animate-pulse">Loading...</p>
      </div>
    </div>
  )
}
