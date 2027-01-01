import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Clock, FolderKanban } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../services/api';

const sampleVelocityData = [
  { day: 'Mon', tasks: 4 },
  { day: 'Tue', tasks: 7 },
  { day: 'Wed', tasks: 5 },
  { day: 'Thu', tasks: 9 },
  { day: 'Fri', tasks: 8 },
];

export default function DashboardPage() {
  const [apiStatus, setApiStatus] = useState({
    loading: true,
    connected: false,
    message: 'Checking backend connection...',
  });

  useEffect(() => {
    let isMounted = true;

    api
      .get('/health')
      .then((res) => {
        if (!isMounted) return;
        setApiStatus({
          loading: false,
          connected: true,
          message: `${res.data?.service || 'TaskFlow API'} (${res.data?.status || 'ok'})`,
        });
      })
      .catch(() => {
        if (!isMounted) return;
        setApiStatus({
          loading: false,
          connected: false,
          message: 'Backend API unreachable',
        });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const summaryCards = [
    {
      title: 'Frontend Stack',
      value: 'React + Vite',
      subtitle: 'Tailwind CSS & Router ready',
      icon: FolderKanban,
    },
    {
      title: 'Backend Status',
      value: apiStatus.loading ? 'Checking...' : apiStatus.connected ? 'Online' : 'Offline',
      subtitle: apiStatus.message,
      icon: Activity,
    },
    {
      title: 'Task Module',
      value: 'Pending',
      subtitle: 'Ready for next phase',
      icon: CheckCircle2,
    },
    {
      title: 'Auth Module',
      value: 'Pending',
      subtitle: 'JWT + bcryptjs configured',
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Welcome to TaskFlow
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Your SaaS workspace foundation is configured and ready for feature development.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map(({ title, value, subtitle, icon: Icon }) => (
          <div
            key={title}
            className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {title}
              </span>
              <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-xl font-semibold text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>
          </div>
        ))}
      </div>

      {/* Recharts Foundation Preview */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">
            Analytics Preview
          </h3>
          <p className="text-xs text-slate-500">
            Sample Recharts container verifying responsive chart rendering.
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sampleVelocityData}>
              <defs>
                <linearGradient id="taskflowIndigo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="tasks"
                stroke="#4f46e5"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#taskflowIndigo)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
