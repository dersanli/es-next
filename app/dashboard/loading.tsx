// Loading UI for the dashboard segment.
// Shown inside the layout while the page component is loading.
// This is the Suspense fallback for the dashboard route group.

export default function DashboardLoading() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <p className="text-sm text-muted-foreground">Loading dashboard...</p>
    </div>
  )
}
