import { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { toDateInputValue } from '../utils/taskStyles';

export default function ProductivityChart() {
  const { tasks, loading } = useTasks();

  const chartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = date.toISOString().split('T')[0];
      const label = date.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ key, day: label, created: 0, completed: 0 });
    }

    const dayMap = new Map(days.map((d) => [d.key, d]));

    tasks.forEach((task) => {
      const createdKey = toDateInputValue(task.createdAt);
      if (dayMap.has(createdKey)) {
        dayMap.get(createdKey).created += 1;
      }

      if (task.status === 'Completed') {
        const completedKey = toDateInputValue(task.updatedAt || task.createdAt);
        if (dayMap.has(completedKey)) {
          dayMap.get(completedKey).completed += 1;
        }
      }
    });

    return days;
  }, [tasks]);

  return (
    <div className="h-full flex flex-col justify-between bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Weekly Productivity
          </h3>
          <p className="text-xs text-slate-500">
            Tasks completed vs. created over the last 7 days
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
            Created
          </span>
        </div>
      </div>

      {loading ? (
        <div className="h-60 rounded-xl bg-slate-100/70 animate-pulse" />
      ) : tasks.length === 0 ? (
        <div className="h-60 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-4">
          <TrendingUp className="h-7 w-7 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">
            No weekly activity yet
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Create and complete tasks to visualize your 7-day trend.
          </p>
        </div>
      ) : (
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="createdGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
                vertical={false}
              />
              <XAxis
                dataKey="day"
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
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                }}
              />
              <Area
                type="monotone"
                dataKey="created"
                name="Created"
                stroke="#38bdf8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#createdGrad)"
              />
              <Area
                type="monotone"
                dataKey="completed"
                name="Completed"
                stroke="#4f46e5"
                strokeWidth={2.25}
                fillOpacity={1}
                fill="url(#completedGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
