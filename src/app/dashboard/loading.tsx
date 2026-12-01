export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-5 animate-pulse">
      <div className="h-1 w-full overflow-hidden rounded-full bg-violet-tint">
        <div className="h-full w-1/2 rounded-full bg-primary" />
      </div>
      <div className="neo-card h-28 p-6 opacity-60" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="neo-card h-32 opacity-50" />
        <div className="neo-card h-32 opacity-50" />
        <div className="neo-card h-32 opacity-50" />
        <div className="neo-card h-32 opacity-50" />
      </div>
    </div>
  );
}
