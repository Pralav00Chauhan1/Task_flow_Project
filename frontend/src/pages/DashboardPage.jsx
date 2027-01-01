import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import StatsCard from '../components/StatsCard';
import ProductivityChart from '../components/ProductivityChart';
import PriorityDistribution from '../components/PriorityDistribution';
import StatusDistributionChart from '../components/StatusDistributionChart';
import CompletionOverview from '../components/CompletionOverview';
import RecentActivity from '../components/RecentActivity';
import UpcomingDeadlines from '../components/UpcomingDeadlines';
import RecentTasks from '../components/RecentTasks';

export default function DashboardPage() {
  const { stats, loading, error } = useTasks();
  const { user } = useAuth();
  const firstName = (user?.name || 'there').split(' ')[0];

  const completionRate = stats.total
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Intro */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Welcome back, {firstName}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Real-time analytics calculated from your workspace tasks.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-2.5 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 5 Real-Time Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatsCard
          title="Total Tasks"
          value={loading ? '—' : stats.total}
          subtitle="All tasks in workspace"
          icon={Layers}
          accentClass="bg-indigo-50 text-indigo-600"
        />
        <StatsCard
          title="Completed Tasks"
          value={loading ? '—' : stats.completed}
          subtitle={`${completionRate}% completion rate`}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-600"
        />
        <StatsCard
          title="Pending Tasks"
          value={loading ? '—' : stats.pending}
          subtitle="Waiting to be started"
          icon={Clock}
          accentClass="bg-amber-50 text-amber-600"
        />
        <StatsCard
          title="In-Progress Tasks"
          value={loading ? '—' : stats.inProgress}
          subtitle="Currently active"
          icon={Loader2}
          accentClass="bg-blue-50 text-blue-600"
        />
        <StatsCard
          title="Overdue Tasks"
          value={loading ? '—' : stats.overdue}
          subtitle="Past due date"
          icon={AlertTriangle}
          accentClass="bg-rose-50 text-rose-600"
        />
      </div>

      {/* Charts Row 1: Weekly Productivity & Priority Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ProductivityChart />
        </div>
        <PriorityDistribution />
      </div>

      {/* Charts Row 2: Task Status Distribution & Task Completion Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StatusDistributionChart />
        <CompletionOverview />
      </div>

      {/* Recent Activity & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity />
        <UpcomingDeadlines />
      </div>

      {/* Recent Tasks */}
      <RecentTasks />
    </div>
  );
}
