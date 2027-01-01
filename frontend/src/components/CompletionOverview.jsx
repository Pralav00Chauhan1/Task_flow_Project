import { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { CheckCircle2 } from 'lucide-react';
import { useTasks } from '../context/TaskContext';

export default function CompletionOverview() {
  const { stats, loading } = useTasks();
  const total = stats.total || 1;
  const completionRate = stats.total
    ? Math.round((stats.completed / total) * 100)
    : 0;

  const ringData = useMemo(
    () => [
      { name: 'Completed', value: stats.completed, color: '#10b981' },
      {
        name: 'Remaining',
        value: Math.max(stats.total - stats.completed, 0),
        color: '#e2e8f0',
      },
    ],
    [stats]
  );

  const segments = [
    {
      label: 'Completed',
      count: stats.completed,
      pct: stats.total ? Math.round((stats.completed / total) * 100) : 0,
      barClass: 'bg-emerald-500',
    },
    {
      label: 'In Progress',
      count: stats.inProgress,
      pct: stats.total ? Math.round((stats.inProgress / total) * 100) : 0,
      barClass: 'bg-indigo-600',
    },
    {
      label: 'Pending',
      count: stats.pending,
      pct: stats.total ? Math.round((stats.pending / total) * 100) : 0,
      barClass: 'bg-amber-400',
    },
  ];

  return (
    <div className="h-full bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col">
      <div>
        <h3 className="text-base font-semibold text-slate-900">
          Task Completion Overview
        </h3>
        <p className="text-xs text-slate-500">
          Overall progress across all workspace tasks
        </p>
      </div>

      {loading ? (
        <div className="h-56 mt-4 rounded-xl bg-slate-100/70 animate-pulse" />
      ) : stats.total === 0 ? (
        <div className="h-56 mt-4 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-4">
          <CheckCircle2 className="h-7 w-7 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">No tasks tracked</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Completion metrics appear once you add tasks.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
            <div className="relative h-36 w-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ringData}
                    dataKey="value"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={60}
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                  >
                    {ringData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold text-slate-900">
                  {completionRate}%
                </span>
                <span className="text-[11px] text-slate-500">Done</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              {segments.map((seg) => (
                <div key={seg.label}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">
                      {seg.label}
                    </span>
                    <span className="text-slate-500 font-medium">
                      {seg.count} ({seg.pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      style={{ width: `${seg.pct}%` }}
                      className={`h-full rounded-full ${seg.barClass} transition-all duration-300`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
