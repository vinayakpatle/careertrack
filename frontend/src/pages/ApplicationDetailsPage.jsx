import { useState, useEffect, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Globe,
  MapPin,
  Briefcase,
  Calendar,
  Banknote,
  Pencil,
  Trash2,
  Plus,
  History,
  FileText,
  StickyNote,
  CalendarClock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationService, interviewService } from '../services/endpoints';
import { StatusBadge } from '../components/StatusBadge';
import { ApplicationForm } from '../components/ApplicationForm';
import { InterviewCard } from '../components/InterviewCard';
import { InterviewFormModal } from '../components/InterviewFormModal';
import { Modal } from '../components/Modal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorMessage } from '../components/ErrorMessage';
import { EmptyState } from '../components/EmptyState';
import { APPLICATION_STATUSES } from '../utils/constants';
import { formatDate, extractApiError } from '../utils/formatters';

export const ApplicationDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status update state
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  // Modals
  const [editOpen, setEditOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [savingInterview, setSavingInterview] = useState(false);
  const [deleteInterviewTarget, setDeleteInterviewTarget] = useState(null);
  const [deletingInterview, setDeletingInterview] = useState(false);

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await applicationService.getById(id);
      setApplication(res.data.application);
      setInterviews(res.data.interviews || []);
    } catch (err) {
      setError(extractApiError(err, 'Application not found or inaccessible.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleStatusChange = async (newStatus) => {
    if (!application || newStatus === application.status) return;
    setStatusUpdating(true);
    try {
      const res = await applicationService.updateStatus(application._id, {
        status: newStatus,
        note: statusNote.trim() || undefined,
      });
      setApplication(res.data.application);
      setStatusNote('');
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleUpdateApplication = async (payload) => {
    setSavingEdit(true);
    try {
      const res = await applicationService.update(application._id, payload);
      setApplication(res.data.application);
      setEditOpen(false);
      toast.success('Application updated');
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteApplication = async () => {
    setDeleting(true);
    try {
      await applicationService.remove(application._id);
      toast.success('Application deleted');
      navigate('/applications', { replace: true });
    } catch (err) {
      toast.error(extractApiError(err));
      setDeleting(false);
    }
  };

  const handleSaveInterview = async (payload) => {
    setSavingInterview(true);
    try {
      if (editingInterview) {
        await interviewService.update(editingInterview._id, payload);
        toast.success('Interview updated');
      } else {
        await interviewService.create(payload);
        toast.success('Interview scheduled');
      }
      setInterviewModalOpen(false);
      setEditingInterview(null);
      fetchDetails();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSavingInterview(false);
    }
  };

  const handleMarkInterviewComplete = async (interview) => {
    try {
      await interviewService.update(interview._id, { status: 'Completed' });
      toast.success('Interview marked as completed');
      fetchDetails();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleDeleteInterview = async () => {
    if (!deleteInterviewTarget) return;
    setDeletingInterview(true);
    try {
      await interviewService.remove(deleteInterviewTarget._id);
      toast.success('Interview removed');
      setDeleteInterviewTarget(null);
      fetchDetails();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setDeletingInterview(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading application details..." />;
  }

  if (error || !application) {
    return (
      <div className="space-y-4">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
        <ErrorMessage
          title="Could not load application"
          message={error || 'Application not found.'}
          onRetry={fetchDetails}
        />
      </div>
    );
  }

  const timeline = [...(application.statusHistory || [])].reverse();

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 sm:text-sm"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 sm:text-sm"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Header Card */}
      <div className="surface-card p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {application.companyName}
              </h2>
              <StatusBadge status={application.status} size="md" />
            </div>
            <p className="mt-1 text-base font-medium text-slate-600">
              {application.jobTitle}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" />
                {application.location || 'Not specified'} ({application.jobType})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-slate-400" />
                {application.employmentType}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-400" />
                Applied {formatDate(application.applicationDate)}
              </span>
              {application.salary && (
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                  <Banknote className="h-4 w-4 text-slate-400" />
                  {application.salary}
                </span>
              )}
            </div>

            {(application.companyWebsite || application.jobUrl) && (
              <div className="mt-4 flex flex-wrap gap-3">
                {application.companyWebsite && (
                  <a
                    href={application.companyWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Company Website
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {application.jobUrl && (
                  <a
                    href={application.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                  >
                    Job Posting
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Quick Status Updater */}
          <div className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 lg:w-72">
            <label
              htmlFor="quick-status"
              className="block text-xs font-semibold text-slate-700"
            >
              Update Application Status
            </label>
            <input
              type="text"
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Optional note (e.g. OA received)"
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none"
            />
            <select
              id="quick-status"
              value={application.status}
              disabled={statusUpdating}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-none disabled:opacity-60"
            >
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 cols: Description, Notes, Interviews */}
        <div className="space-y-6 lg:col-span-2">
          {/* Job Description */}
          <div className="surface-card p-6">
            <div className="mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4 text-indigo-600" />
              <h3 className="text-sm font-semibold text-slate-900">Job Description</h3>
            </div>
            {application.description ? (
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-600">
                {application.description}
              </p>
            ) : (
              <p className="text-sm text-slate-400 italic">
                No job description added yet. Click Edit to add key responsibilities or
                required skills.
              </p>
            )}
          </div>

          {/* Personal Notes */}
          <div className="surface-card p-6">
            <div className="mb-3 flex items-center gap-2">
              <StickyNote className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-semibold text-slate-900">Personal Notes</h3>
            </div>
            {application.notes ? (
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-600">
                {application.notes}
              </p>
            ) : (
              <p className="text-sm text-slate-400 italic">
                No notes recorded yet. Add referral details, prep points, or follow-up dates.
              </p>
            )}
          </div>

          {/* Linked Interviews */}
          <div className="surface-card p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-cyan-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Interviews ({interviews.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingInterview(null);
                  setInterviewModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Schedule Round
              </button>
            </div>

            {interviews.length === 0 ? (
              <EmptyState
                compact
                icon={CalendarClock}
                title="No interviews scheduled"
                description="Add interview rounds, dates, meeting links, and notes for this role."
              />
            ) : (
              <div className="space-y-3">
                {interviews.map((interview) => (
                  <InterviewCard
                    key={interview._id}
                    interview={interview}
                    hideCompany
                    onEdit={(int) => {
                      setEditingInterview(int);
                      setInterviewModalOpen(true);
                    }}
                    onDelete={setDeleteInterviewTarget}
                    onMarkComplete={handleMarkInterviewComplete}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Application Timeline */}
        <div className="surface-card h-fit p-6">
          <div className="mb-4 flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Application Timeline
            </h3>
          </div>

          {timeline.length === 0 ? (
            <p className="text-xs text-slate-400">No history recorded yet.</p>
          ) : (
            <ol className="relative space-y-5 border-l border-slate-200 pl-5">
              {timeline.map((entry, idx) => (
                <li key={`${entry.status}-${idx}`} className="relative">
                  <span
                    className={`absolute top-1 -left-[25px] h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                      idx === 0 ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={entry.status} />
                    <span className="text-[11px] text-slate-400">
                      {formatDate(entry.changedAt)}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {entry.note}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {/* Modals */}
      <Modal
        isOpen={editOpen}
        onClose={() => !savingEdit && setEditOpen(false)}
        title="Edit Application"
        subtitle={`Update ${application.companyName} — ${application.jobTitle}`}
      >
        <ApplicationForm
          initialData={application}
          onSubmit={handleUpdateApplication}
          onCancel={() => setEditOpen(false)}
          loading={savingEdit}
          submitLabel="Save Changes"
        />
      </Modal>

      <InterviewFormModal
        isOpen={interviewModalOpen}
        onClose={() => {
          setInterviewModalOpen(false);
          setEditingInterview(null);
        }}
        onSubmit={handleSaveInterview}
        applications={[application]}
        initialData={editingInterview}
        defaultApplicationId={application._id}
        loading={savingInterview}
      />

      <ConfirmationDialog
        isOpen={deleteOpen}
        title="Delete application?"
        message={`Are you sure you want to delete ${application.companyName} (${application.jobTitle})? Linked interviews will also be removed.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteApplication}
        onCancel={() => !deleting && setDeleteOpen(false)}
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteInterviewTarget)}
        title="Delete interview?"
        message={`Remove "${deleteInterviewTarget?.round}" from this application?`}
        confirmLabel="Delete"
        loading={deletingInterview}
        onConfirm={handleDeleteInterview}
        onCancel={() => !deletingInterview && setDeleteInterviewTarget(null)}
      />
    </div>
  );
};
