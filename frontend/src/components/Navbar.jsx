import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/formatters';

const PAGE_TITLES = [
  { match: '/dashboard', title: 'Dashboard', subtitle: 'Your job search overview & analytics' },
  { match: '/applications/new', title: 'Add Application', subtitle: 'Record a new opportunity' },
  { match: '/applications/', title: 'Application Details', subtitle: 'Company, timeline & interviews' },
  { match: '/applications', title: 'Applications', subtitle: 'Track and filter every role you applied to' },
  { match: '/interviews', title: 'Interview Tracker', subtitle: 'Manage rounds, links & schedules' },
  { match: '/profile', title: 'Profile & Settings', subtitle: 'Account details and security' },
];

export const Navbar = ({ onMenuClick, onQuickAdd }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const current =
    PAGE_TITLES.find((item) => pathname.startsWith(item.match)) || PAGE_TITLES[0];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            {current.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {current.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onQuickAdd}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 sm:px-3.5 sm:text-sm"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span className="hidden sm:inline">New Application</span>
          <span className="sm:hidden">Add</span>
        </button>

        <Link
          to="/profile"
          title={user?.name || 'Profile'}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/80 transition hover:bg-indigo-100"
        >
          {getInitials(user?.name)}
        </Link>
      </div>
    </header>
  );
};
