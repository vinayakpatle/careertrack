import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, MapPin, Calendar, Banknote } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { formatDate } from '../utils/formatters';

export const ApplicationTable = ({ applications = [], onEdit, onDelete }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[780px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <th className="px-5 py-3.5">Company &amp; Role</th>
            <th className="px-4 py-3.5">Location</th>
            <th className="px-4 py-3.5">Type</th>
            <th className="px-4 py-3.5">Applied</th>
            <th className="px-4 py-3.5">Compensation</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {applications.map((app) => (
            <tr
              key={app._id}
              className="group transition hover:bg-slate-50/80"
            >
              <td className="px-5 py-3.5">
                <Link
                  to={`/applications/${app._id}`}
                  className="block focus-visible:outline-indigo-600"
                >
                  <div className="font-semibold text-slate-900 group-hover:text-indigo-600">
                    {app.companyName}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">{app.jobTitle}</div>
                </Link>
              </td>
              <td className="px-4 py-3.5 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {app.location || app.jobType}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <div className="text-xs font-medium text-slate-700">
                  {app.employmentType}
                </div>
                <div className="text-[11px] text-slate-400">{app.jobType}</div>
              </td>
              <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                {formatDate(app.applicationDate)}
              </td>
              <td className="px-4 py-3.5 text-xs font-medium text-slate-700 whitespace-nowrap">
                {app.salary || '—'}
              </td>
              <td className="px-4 py-3.5">
                <StatusBadge status={app.status} />
              </td>
              <td className="px-5 py-3.5 text-right">
                <div className="inline-flex items-center gap-1">
                  <Link
                    to={`/applications/${app._id}`}
                    title="View details"
                    aria-label={`View ${app.companyName} details`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => onEdit(app)}
                    title="Edit application"
                    aria-label={`Edit ${app.companyName}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(app)}
                    title="Delete application"
                    aria-label={`Delete ${app.companyName}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const ApplicationCard = ({ application, onEdit, onDelete }) => {
  return (
    <div className="surface-card surface-card-hover flex flex-col justify-between p-5">
      <div>
        <div className="flex items-start justify-between gap-3">
          <Link to={`/applications/${application._id}`} className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-slate-900 hover:text-indigo-600">
              {application.companyName}
            </h3>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {application.jobTitle}
            </p>
          </Link>
          <StatusBadge status={application.status} />
        </div>

        <div className="mt-4 space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate">
              {application.location ? `${application.location} · ` : ''}
              {application.jobType}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Applied {formatDate(application.applicationDate)}</span>
          </div>
          {application.salary && (
            <div className="flex items-center gap-2">
              <Banknote className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium text-slate-700">{application.salary}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
          {application.employmentType}
        </span>
        <div className="flex items-center gap-1">
          <Link
            to={`/applications/${application._id}`}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-indigo-600 transition hover:bg-indigo-50"
          >
            View
          </Link>
          <button
            type="button"
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.companyName}`}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.companyName}`}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
