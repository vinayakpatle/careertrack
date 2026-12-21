export const APPLICATION_STATUSES = [
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
];

export const JOB_TYPES = ['Remote', 'Hybrid', 'On-site'];

export const EMPLOYMENT_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];

export const INTERVIEW_TYPES = [
  'Technical',
  'HR',
  'Managerial',
  'Online Assessment',
];

export const INTERVIEW_STATUSES = [
  'Scheduled',
  'Completed',
  'Cancelled',
  'Rescheduled',
];

export const STATUS_STYLES = {
  Applied: {
    badge: 'bg-blue-50 text-blue-700 ring-blue-200/80',
    dot: 'bg-blue-500',
    hex: '#3b82f6',
  },
  Assessment: {
    badge: 'bg-purple-50 text-purple-700 ring-purple-200/80',
    dot: 'bg-purple-500',
    hex: '#8b5cf6',
  },
  Interview: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-200/80',
    dot: 'bg-amber-500',
    hex: '#f59e0b',
  },
  Offer: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
    dot: 'bg-emerald-500',
    hex: '#10b981',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 ring-rose-200/80',
    dot: 'bg-rose-500',
    hex: '#f43f5e',
  },
  Withdrawn: {
    badge: 'bg-slate-100 text-slate-600 ring-slate-200/80',
    dot: 'bg-slate-400',
    hex: '#94a3b8',
  },
};

export const INTERVIEW_STATUS_STYLES = {
  Scheduled: {
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-200/80',
    dot: 'bg-indigo-500',
  },
  Completed: {
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80',
    dot: 'bg-emerald-500',
  },
  Cancelled: {
    badge: 'bg-rose-50 text-rose-700 ring-rose-200/80',
    dot: 'bg-rose-500',
  },
  Rescheduled: {
    badge: 'bg-amber-50 text-amber-700 ring-amber-200/80',
    dot: 'bg-amber-500',
  },
};
