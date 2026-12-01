export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-5xl py-2">
      <div className="h-1 w-full overflow-hidden rounded-full bg-violet-tint">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
      </div>
    </div>
  );
}
