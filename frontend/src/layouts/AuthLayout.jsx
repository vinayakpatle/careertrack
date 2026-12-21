import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, BarChart3, CalendarClock } from 'lucide-react';
import { Logo } from '../components/Logo';

const HIGHLIGHTS = [
  {
    icon: BarChart3,
    title: 'Real-time analytics',
    description: 'Visualize application status, monthly activity, and response trends.',
  },
  {
    icon: CalendarClock,
    title: 'Interview tracking',
    description: 'Manage rounds, meeting links, timings, and prep notes effortlessly.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    description: 'Encrypted passwords, JWT auth, and strict per-user data isolation.',
  },
];

export const AuthLayout = ({ title, subtitle, children, footer }) => {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left Feature Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-10 text-white lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-indigo-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-0 bottom-0 h-80 w-80 rounded-full bg-cyan-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <Link to="/">
            <Logo dark size="md" />
          </Link>
        </div>

        <div className="relative max-w-md space-y-8">
          <div>
            <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300 ring-1 ring-indigo-400/25">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Built for students, grads &amp; job seekers
            </p>
            <h2 className="text-3xl leading-tight font-bold tracking-tight text-white">
              Bring clarity to every stage of your job search.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Replace messy spreadsheets with one structured workspace for applications,
              status timelines, interview schedules, and progress analytics.
            </p>
          </div>

          <div className="space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, title: hTitle, description }) => (
              <div key={hTitle} className="flex items-start gap-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-indigo-400 ring-1 ring-slate-700/80">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{hTitle}</h3>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          CareerTrack &middot; Job Application Management System
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col items-center justify-center bg-slate-50 px-5 py-10 sm:px-8">
        <div className="mb-8 lg:hidden">
          <Link to="/">
            <Logo size="md" />
          </Link>
        </div>

        <div className="w-full max-w-md">
          <div className="surface-card p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
              )}
            </div>
            {children}
          </div>
          {footer && (
            <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>
          )}
        </div>
      </div>
    </div>
  );
};
