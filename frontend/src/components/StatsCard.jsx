export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentClass = 'bg-indigo-50 text-indigo-600',
}) {
  return (
    <div className="h-full flex flex-col justify-between bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:border-indigo-200/80 transition-all duration-200">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-slate-900">
            {value}
          </p>
        </div>
        <div
          className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${accentClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-slate-100/80 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 truncate">{subtitle}</span>
        {trend && (
          <span className="font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
