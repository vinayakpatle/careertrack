import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { formatDate, getDaysUntil } from '../utils/formatters';

export const InterviewCard = ({
  interview,
  onEdit,
  onDelete,
  onMarkComplete,
  hideCompany = false,
}) => {
  const countdown = getDaysUntil(interview.interviewDate);
  const isUpcoming =
    ['Scheduled', 'Rescheduled'].includes(interview.status) &&
    countdown !== null &&
    !countdown.includes('ago') &&
    countdown !== 'Yesterday';

  return (
    <div className="surface-card surface-card-hover p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              {interview.round}
            </h3>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {interview.interviewType}
            </span>
          </div>
          {!hideCompany && interview.application && (
            <Link
              to={`/applications/${interview.application._id}`}
              className="mt-1 inline-block text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              {interview.application.companyName} — {interview.application.jobTitle}
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isUpcoming && (
            <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-semibold text-cyan-700 ring-1 ring-cyan-200/80">
              {countdown}
            </span>
          )}
          <StatusBadge status={interview.status} variant="interview" />
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          {formatDate(interview.interviewDate)}
        </span>
        {interview.interviewTime && (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {interview.interviewTime}
          </span>
        )}
        {interview.meetingLink && (
          <a
            href={interview.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            <Video className="h-3.5 w-3.5" />
            Join meeting
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      {interview.notes && (
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
          {interview.notes}
        </p>
      )}

      <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-3">
        {onMarkComplete && interview.status !== 'Completed' && interview.status !== 'Cancelled' && (
          <button
            type="button"
            onClick={() => onMarkComplete(interview)}
            className="mr-auto inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark completed
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(interview)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(interview)}
            aria-label="Delete interview"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        )}
      </div>
    </div>
  );
};
