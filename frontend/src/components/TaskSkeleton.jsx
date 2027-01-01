export default function TaskSkeleton({ viewMode = 'list', count = 6 }) {
  const items = Array.from({ length: count });

  if (viewMode === 'grid') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm animate-pulse space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 rounded-md bg-slate-200" />
                <div className="h-5 w-16 rounded-md bg-slate-100" />
              </div>
              <div className="h-5 w-14 rounded-full bg-slate-200" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-3/4 rounded bg-slate-200" />
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-2/3 rounded bg-slate-100" />
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="h-6 w-24 rounded-full bg-slate-100" />
              <div className="flex gap-1.5">
                <div className="h-6 w-6 rounded-lg bg-slate-100" />
                <div className="h-6 w-6 rounded-lg bg-slate-100" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200/70 bg-white animate-pulse"
        >
          <div className="flex items-center gap-3 flex-1">
            <div className="h-5 w-5 rounded-md bg-slate-200 shrink-0" />
            <div className="space-y-2 flex-1 max-w-md">
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
          <div className="flex items-center gap-2.5 pl-8 sm:pl-0">
            <div className="h-6 w-16 rounded-full bg-slate-100" />
            <div className="h-6 w-24 rounded-full bg-slate-100" />
            <div className="h-4 w-14 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
