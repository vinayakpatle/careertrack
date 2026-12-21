import { useState, useEffect, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  CalendarClock,
  Award,
  XCircle,
  Plus,
  ArrowRight,
  Video,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/endpoints';
import { DashboardCard } from '../components/DashboardCard';
import {
  StatusDistributionChart,
  MonthlyActivityChart,
  ApplicationTrendsChart,
} from '../components/StatisticsChart';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  formatDate,
  formatRelativeTime,
  getDaysUntil,
  extractApiError,
} from '../utils/formatters';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { refreshTick, openQuickAdd } = useOutletContext() || {};

  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, recentRes, interviewsRes] = await Promise.all([
        dashboardService.stats(),
        dashboardService.recentApplications(5),
        dashboardService.upcomingInterviews(5),
      ]);
      setStats(statsRes.data);
      setRecentApps(recentRes.data.applications || []);
      setUpcomingInterviews(interviewsRes.data.interviews || []);
    } catch (err) {
      setError(extractApiError(err, 'Could not load dashboard analytics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard, refreshTick]);

  const summary = stats?.summary || {
    totalApplications: 0,
    inProgress: 0,
    interviewsScheduled: 0,
    offersReceived: 0,
    rejectedApplications: 0,
    responseRate: 0,
  };

  if (error && !stats) {
    return (
      <ErrorMessage
        title="Dashboard unavailable"
        message={error}
        onRetry={fetchDashboard}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Here&apos;s your live application summary backed by your CareerTrack records.
          </p>
        </div>
        <button
          type="button"
          onClick={openQuickAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add Application
        </button>
      </div>

      {/* 5 KPI Cards */}
      <section aria-label="Key statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard
          title="Total Applications"
          value={summary.totalApplications}
          subtitle={`${summary.responseRate}% response rate`}
          icon={Briefcase}
          accent="indigo"
          loading={loading}
        />
        <DashboardCard
          title="In Progress"
          value={summary.inProgress}
          subtitle="Applied, assessment & interview"
          icon={Clock}
          accent="cyan"
          loading={loading}
        />
        <DashboardCard
          title="Interviews Scheduled"
          value={summary.interviewsScheduled}
          subtitle="Upcoming active rounds"
          icon={CalendarClock}
          accent="amber"
          loading={loading}
        />
        <DashboardCard
          title="Offers Received"
          value={summary.offersReceived}
          subtitle="Congratulations!"
          icon={Award}
          accent="emerald"
          loading={loading}
        />
        <DashboardCard
          title="Rejected"
          value={summary.rejectedApplications}
          subtitle="Closed applications"
          icon={XCircle}
          accent="rose"
          loading={loading}
        />
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="surface-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Applications by Status
              </h3>
              <p className="text-xs text-slate-500">Current pipeline distribution</p>
            </div>
          </div>
          {loading ? (
            <LoadingSpinner label="Loading chart..." />
          ) : (
            <StatusDistributionChart data={stats?.byStatus || []} />
          )}
        </div>

        <div className="surface-card p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Monthly Application Activity
              </h3>
              <p className="text-xs text-slate-500">Applications submitted (last 6 months)</p>
            </div>
          </div>
          {loading ? (
            <LoadingSpinner label="Loading chart..." />
          ) : (
            <MonthlyActivityChart data={stats?.monthlyActivity || []} />
          )}
        </div>
      </section>

      {/* Trends Chart */}
      <section className="surface-card p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900">Application Trends</h3>
          <p className="text-xs text-slate-500">
            Monthly volume vs. roles reaching interview or offer stage
          </p>
        </div>
        {loading ? (
          <LoadingSpinner label="Loading trends..." />
        ) : (
          <ApplicationTrendsChart data={stats?.monthlyActivity || []} />
        )}
      </section>

      {/* Lower Content Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Applications */}
        <div className="surface-card flex flex-col lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recent Applications</h3>
              <p className="text-xs text-slate-500">Your latest tracked opportunities</p>
            </div>
            <Link
              to="/applications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : recentApps.length === 0 ? (
            <EmptyState
              compact
              icon={Briefcase}
              title="No applications yet"
              description="Add your first job or internship application to populate your dashboard."
              action={
                <button
                  type="button"
                  onClick={openQuickAdd}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Application
                </button>
              }
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentApps.map((app) => (
                <li key={app._id}>
                  <Link
                    to={`/applications/${app._id}`}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-slate-50/80"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {app.companyName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {app.jobTitle} &middot; {app.jobType}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden text-xs text-slate-400 sm:inline">
                        {formatDate(app.applicationDate, { year: undefined })}
                      </span>
                      <StatusBadge status={app.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Upcoming Interviews */}
        <div className="surface-card flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Upcoming Interviews</h3>
              <p className="text-xs text-slate-500">Scheduled &amp; rescheduled</p>
            </div>
            <Link
              to="/interviews"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : upcomingInterviews.length === 0 ? (
            <EmptyState
              compact
              icon={CalendarClock}
              title="No upcoming interviews"
              description="Schedule an interview round to keep links and dates organized."
              action={
                <Link
                  to="/interviews"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Open Interview Tracker
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcomingInterviews.map((int) => (
                <li key={int._id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {int.application?.companyName || 'Company'}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {int.round} &middot; {int.interviewType}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 ring-1 ring-cyan-200/80">
                      {getDaysUntil(int.interviewDate)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {formatDate(int.interviewDate, { year: undefined })}
                      {int.interviewTime ? ` · ${int.interviewTime}` : ''}
                    </span>
                    {int.meetingLink && (
                      <a
                        href={int.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                      >
                        <Video className="h-3 w-3" />
                        Join
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Recent Activity Feed */}
      <section className="surface-card">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <Activity className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-900">Recent Activity</h3>
        </div>
        {loading ? (
          <LoadingSpinner />
        ) : (stats?.recentActivity || []).length === 0 ? (
          <EmptyState
            compact
            icon={Activity}
            title="No recent activity"
            description="Status changes and interview updates will appear here automatically."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {stats.recentActivity.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/applications/${item.applicationId}`}
                  className="flex items-center justify-between gap-4 px-5 py-3 transition hover:bg-slate-50/80"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        item.type === 'interview' ? 'bg-cyan-500' : 'bg-indigo-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {item.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <StatusBadge
                      status={item.status}
                      variant={item.type === 'interview' ? 'interview' : 'application'}
                    />
                    <span className="hidden text-xs text-slate-400 sm:inline">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
