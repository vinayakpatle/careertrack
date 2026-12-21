import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  Filter,
  History,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Briefcase,
    title: 'Centralized Application Tracking',
    description:
      'Store every company, role, link, stipend/salary, job description, and personal note in one structured workspace.',
  },
  {
    icon: History,
    title: 'Status History & Timelines',
    description:
      'Move applications across Applied, Assessment, Interview, Offer, Rejected, or Withdrawn with an automatic progress timeline.',
  },
  {
    icon: CalendarClock,
    title: 'Dedicated Interview Tracker',
    description:
      'Schedule technical, HR, managerial, and online assessment rounds with meeting links, times, and preparation notes.',
  },
  {
    icon: BarChart3,
    title: 'Visual Progress Analytics',
    description:
      'Monitor total applications, in-progress roles, interviews scheduled, monthly activity, and response trends at a glance.',
  },
  {
    icon: Filter,
    title: 'Instant Search & Filtering',
    description:
      'Quickly locate any application by company, title, location, work mode, employment type, status, or date.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Multi-User Isolation',
    description:
      'Bcrypt password hashing, JWT authentication, and strict ownership checks ensure only you can access your records.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your workspace',
    description: 'Register in seconds with a secure account. No credit card or complex setup required.',
  },
  {
    step: '02',
    title: 'Log applications & interviews',
    description: 'Add every role you apply to along with job links, deadlines, notes, and upcoming interview rounds.',
  },
  {
    step: '03',
    title: 'Track progress & land offers',
    description: 'Update statuses, review your timeline, and monitor response metrics from one clean dashboard.',
  },
];

const BENEFITS = [
  'Never miss an interview deadline or lose a meeting link',
  'Replace fragile spreadsheets with searchable, structured records',
  'Measure your application momentum across weeks and months',
  'Prepare better with role-specific notes and round history',
];

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/">
            <Logo size="md" />
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-slate-900">
              Features
            </a>
            <a href="#how-it-works" className="transition hover:text-slate-900">
              How it works
            </a>
            <a href="#benefits" className="transition hover:text-slate-900">
              Benefits
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-slate-50/70 pt-16 pb-20 sm:pt-24 sm:pb-24">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent"
          aria-hidden="true"
        />
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              Smart job application tracking for students &amp; graduates
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
              Organize every job application in{' '}
              <span className="text-indigo-600">one focused workspace</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              CareerTrack helps you track companies, manage interview rounds, monitor
              status timelines, and visualize your progress—so you can spend less time
              juggling spreadsheets and more time preparing.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 sm:w-auto"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Start Tracking Free'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 sm:w-auto"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Product Preview Card (illustrative UI preview) */}
          <div className="mx-auto mt-14 max-w-4xl">
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  Dashboard Interface Preview (Illustrative Sample)
                </span>
                <span className="w-10" />
              </div>

              <div className="grid gap-4 p-5 sm:grid-cols-4 sm:p-6">
                {[
                  { label: 'Total Tracked', value: '—', note: 'Live MongoDB count', accent: 'text-indigo-600 bg-indigo-50' },
                  { label: 'In Progress', value: '—', note: 'Active pipeline', accent: 'text-cyan-600 bg-cyan-50' },
                  { label: 'Interviews', value: '—', note: 'Upcoming rounds', accent: 'text-amber-600 bg-amber-50' },
                  { label: 'Offers', value: '—', note: 'Received offers', accent: 'text-emerald-600 bg-emerald-50' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                  >
                    <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      {kpi.label}
                    </p>
                    <p className="mt-1.5 text-xl font-bold text-slate-900">{kpi.value}</p>
                    <span className={`mt-2 inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold ${kpi.accent}`}>
                      {kpi.note}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 border-t border-slate-100 bg-slate-50/40 p-5 sm:grid-cols-3 sm:p-6">
                <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:col-span-2">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Application Pipeline Workflow
                    </span>
                    <TrendingUp className="h-3.5 w-3.5 text-indigo-500" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { label: 'Applied', cls: 'bg-blue-50 text-blue-700 ring-blue-200' },
                      { label: 'Assessment', cls: 'bg-purple-50 text-purple-700 ring-purple-200' },
                      { label: 'Interview', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
                      { label: 'Offer', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
                      { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 ring-rose-200' },
                      { label: 'Withdrawn', cls: 'bg-slate-100 text-slate-600 ring-slate-200' },
                    ].map((s) => (
                      <span
                        key={s.label}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${s.cls}`}
                      >
                        {s.label}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white p-4">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Clock className="h-3.5 w-3.5 text-cyan-600" />
                    Interview Readiness
                  </div>
                  <p className="text-xs leading-relaxed text-slate-500">
                    Round names, meeting links, schedules, and prep notes stay linked
                    directly to each application.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              Core Capabilities
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Everything you need to manage your job hunt
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Designed around the real workflow of students, fresh graduates, and
              engineers applying across multiple companies.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="surface-card surface-card-hover p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                  <Icon className="h-5 w-5" strokeWidth={2} />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-100 bg-slate-50/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              From application to offer in three simple steps
            </h2>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {STEPS.map(({ step, title, description }) => (
              <div key={step} className="surface-card relative p-6">
                <span className="text-xs font-bold tracking-wider text-indigo-600">
                  STEP {step}
                </span>
                <h3 className="mt-2.5 text-lg font-semibold text-slate-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
              Why CareerTrack
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Stay organized when every opportunity counts
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Applying to 20, 50, or 100+ internships and roles gets overwhelming quickly.
              CareerTrack keeps every detail structured, searchable, and backed by live
              analytics so you always know what comes next.
            </p>

            <ul className="mt-6 space-y-3">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card bg-slate-900 p-8 text-white sm:p-10">
            <h3 className="text-xl font-bold">Ready to take control of your search?</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Create your CareerTrack account and start organizing your job applications,
              interview schedules, and progress metrics right away.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
              >
                {isAuthenticated ? 'Open Dashboard' : 'Create Free Account'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <Logo size="sm" />
          <p className="text-xs text-slate-500">
            CareerTrack — Full-Stack MERN Job Application Management System
          </p>
        </div>
      </footer>
    </div>
  );
};
