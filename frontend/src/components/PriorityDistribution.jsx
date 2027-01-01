import { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieChartIcon } from 'lucide-react';
import { useTasks } from '../context/TaskContext';

const PRIORITY_COLORS = {
  High: '#f43f5e',
  Medium: '#f59e0b',
  Low: '#10b981',
};

export default function PriorityDistribution() {
  const { tasks, loading } = useTasks();

  const data = useMemo(() => {
    const counts = { High: 0, Medium: 0, Low: 0 };
    tasks.forEach((t) => {
      if (counts[t.priority] !== undefined) counts[t.priority] += 1;
    });
    return [
      { name: 'High Priority', key: 'High', value: counts.High, color: PRIORITY_COLORS.High },
      { name: 'Medium Priority', key: 'Medium', value: counts.Medium, color: PRIORITY_COLORS.Medium },
      { name: 'Low Priority', key: 'Low', value: counts.Low, color: PRIORITY_COLORS.Low },
    ];
  }, [tasks]);

  const total = tasks.length || 1;

  return (
    <div className="h-full bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col">
      <div>
        <h3 className="text-base font-semibold text-slate-900">
          Priority Distribution
        </h3>
        <p className="text-xs text-slate-500">
          Breakdown of tasks by urgency level
        </p>
      </div>

      {loading ? (
        <div className="h-56 mt-4 rounded-xl bg-slate-100/70 animate-pulse" />
      ) : tasks.length === 0 ? (
        <div className="h-56 mt-4 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-center px-4">
          <PieChartIcon className="h-7 w-7 text-slate-300 mb-2" />
          <p className="text-sm font-medium text-slate-700">No priority data</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Priority breakdown updates as tasks are added.
          </p>
        </div>
      ) : (
        <>
          <div className="h-44 w-full mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={70}
                  paddingAngle={4}
                  stroke="none"
                >
                  {data.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-2.5">
            {data.map((item) => {
              const pct = Math.round((item.value / total) * 100);
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-slate-700">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-slate-500 font-medium">
                    {item.value} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
