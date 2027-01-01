import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { useTasks } from '../context/TaskContext';

export default function StatusDistributionChart() {
  const { stats, loading } = useTasks();

  const data = useMemo(
    () => [
      { name: 'Pending', count: stats.pending, color: '#f59e0b' },
      { name: 'In Progress', count: stats.inProgress, color: '#4f46e5' },
      { name: 'Completed', count: stats.completed, color: '#10b981' },
      { name: 'Overdue', count: stats.overdue, color: '#f43f5e' },
    ],
    [stats]
  );

  return (
    <div className="h-full bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col">
      <div>
        <h3 className="text-base font-semibold text-slate-900">
          Task Status Distribution
        </h3>
        <p className="text-xs text-slate-500">
          Live breakdown across workflow stages
        </p>
      </div>

      {loading ? (
        <div className="h-60 mt-4 rounded-xl bg-slate-100/70 animate-pulse" />
      ) : stats.total === 0 ? (
        <div className="h-60 mt-4 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-4">
          <BarChart3 className="h-7 w-7 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">No status data yet</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Create tasks to see status distribution.
          </p>
        </div>
      ) : (
        <div className="h-60 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                stroke="#64748b"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: '#f8fafc' }}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                }}
              />
              <Bar dataKey="count" name="Tasks" radius={[8, 8, 0, 0]} maxBarSize={44}>
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
