import { STATUS_STYLES, INTERVIEW_STATUS_STYLES } from '../utils/constants';

export const StatusBadge = ({ status, variant = 'application', size = 'sm' }) => {
  const palette =
    variant === 'interview'
      ? INTERVIEW_STATUS_STYLES[status] || INTERVIEW_STATUS_STYLES.Scheduled
      : STATUS_STYLES[status] || STATUS_STYLES.Applied;

  const sizeClass =
    size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset whitespace-nowrap ${sizeClass} ${palette.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${palette.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
};
