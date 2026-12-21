import { useState, useEffect, useCallback } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Plus, CalendarClock, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import { interviewService, applicationService } from '../services/endpoints';
import { InterviewCard } from '../components/InterviewCard';
import { InterviewFormModal } from '../components/InterviewFormModal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { FilterDropdown } from '../components/FilterDropdown';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { INTERVIEW_TYPES } from '../utils/constants';
import { extractApiError } from '../utils/formatters';

const TABS = [
  { id: 'all', label: 'All Interviews' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
];

export const InterviewsPage = () => {
  const { refreshTick } = useOutletContext() || {};

  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('upcoming');
  const [typeFilter, setTypeFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [intRes, appsRes] = await Promise.all([
        interviewService.list({
          scope: activeTab === 'all' ? undefined : activeTab,
          type: typeFilter,
        }),
        applicationService.list({ limit: 100, sort: 'updated' }),
      ]);
      setInterviews(intRes.data.interviews || []);
      setApplications(appsRes.data.applications || []);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load interviews.'));
    } finally {
      setLoading(false);
    }
  }, [activeTab, typeFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshTick]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingInterview) {
        await interviewService.update(editingInterview._id, payload);
        toast.success('Interview updated');
      } else {
        await interviewService.create(payload);
        toast.success('Interview scheduled');
      }
      setModalOpen(false);
      setEditingInterview(null);
      fetchData();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleMarkComplete = async (interview) => {
    try {
      await interviewService.update(interview._id, { status: 'Completed' });
      toast.success('Marked as completed');
      fetchData();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await interviewService.remove(deleteTarget._id);
      toast.success('Interview deleted');
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Interview Tracker
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Schedule rounds, organize meeting links, and keep preparation notes together.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (applications.length === 0) {
              toast.error('Add an application first before scheduling an interview.');
              return;
            }
            setEditingInterview(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Schedule Interview
        </button>
      </div>

      {/* Tabs + Filter */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1"
          role="tablist"
          aria-label="Interview scope"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <FilterDropdown
          id="interview-type-filter"
          label="Filter by interview type"
          value={typeFilter}
          onChange={setTypeFilter}
          options={[
            { value: 'All', label: 'All interview types' },
            ...INTERVIEW_TYPES.map((t) => ({ value: t, label: t })),
          ]}
          className="w-full sm:w-52"
        />
      </div>

      {/* Content */}
      {error ? (
        <ErrorMessage message={error} onRetry={fetchData} />
      ) : loading ? (
        <div className="surface-card">
          <LoadingSpinner label="Loading interviews..." />
        </div>
      ) : applications.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={Briefcase}
            title="Add an application first"
            description="Interviews are linked directly to your tracked job applications. Add an application to start scheduling rounds."
            action={
              <Link
                to="/applications"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Go to Applications
              </Link>
            }
          />
        </div>
      ) : interviews.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={CalendarClock}
            title={`No ${activeTab === 'all' ? '' : `${activeTab} `}interviews found`}
            description={
              activeTab === 'upcoming'
                ? 'Schedule an upcoming technical, HR, managerial, or online assessment round.'
                : 'Interviews matching your selected filter will appear here.'
            }
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingInterview(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Schedule Interview
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {interviews.map((interview) => (
            <InterviewCard
              key={interview._id}
              interview={interview}
              onEdit={(int) => {
                setEditingInterview(int);
                setModalOpen(true);
              }}
              onDelete={setDeleteTarget}
              onMarkComplete={handleMarkComplete}
            />
          ))}
        </div>
      )}

      <InterviewFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingInterview(null);
        }}
        onSubmit={handleSave}
        applications={applications}
        initialData={editingInterview}
        loading={saving}
      />

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete interview?"
        message={`Are you sure you want to remove "${deleteTarget?.round}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
};
