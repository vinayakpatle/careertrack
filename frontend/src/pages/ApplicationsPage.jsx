import { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Plus,
  Briefcase,
  LayoutList,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationService } from '../services/endpoints';
import { useDebounce } from '../hooks/useDebounce';
import { SearchBar } from '../components/SearchBar';
import { FilterDropdown } from '../components/FilterDropdown';
import { ApplicationTable, ApplicationCard } from '../components/ApplicationTable';
import { ApplicationForm } from '../components/ApplicationForm';
import { Modal } from '../components/Modal';
import { ConfirmationDialog } from '../components/ConfirmationDialog';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  EMPLOYMENT_TYPES,
} from '../utils/constants';
import { extractApiError } from '../utils/formatters';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest applied' },
  { value: 'oldest', label: 'Oldest applied' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'company_asc', label: 'Company (A–Z)' },
  { value: 'company_desc', label: 'Company (Z–A)' },
];

export const ApplicationsPage = () => {
  const { refreshTick } = useOutletContext() || {};

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & view state
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState('All');
  const [jobType, setJobType] = useState('All');
  const [employmentType, setEmploymentType] = useState('All');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('table');

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hasActiveFilters =
    Boolean(debouncedSearch.trim()) ||
    status !== 'All' ||
    jobType !== 'All' ||
    employmentType !== 'All';

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await applicationService.list({
        search: debouncedSearch.trim() || undefined,
        status,
        jobType,
        employmentType,
        sort,
        page,
        limit: 10,
      });
      setApplications(res.data.applications || []);
      setPagination(res.data.pagination || { total: 0, page: 1, totalPages: 1, limit: 10 });
    } catch (err) {
      setError(extractApiError(err, 'Failed to load applications.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, jobType, employmentType, sort, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications, refreshTick]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, jobType, employmentType, sort]);

  const handleOpenCreate = () => {
    setEditingApp(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (app) => {
    setEditingApp(app);
    setFormOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingApp) {
        await applicationService.update(editingApp._id, payload);
        toast.success('Application updated successfully');
      } else {
        await applicationService.create(payload);
        toast.success('Application created successfully');
      }
      setFormOpen(false);
      setEditingApp(null);
      fetchApplications();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await applicationService.remove(deleteTarget._id);
      toast.success('Application deleted');
      setDeleteTarget(null);
      fetchApplications();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('All');
    setJobType('All');
    setEmploymentType('All');
    setSort('newest');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            All Applications
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {pagination.total}{' '}
            {pagination.total === 1 ? 'application' : 'applications'} found
            {hasActiveFilters ? ' matching your filters' : ''}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5"
            role="group"
            aria-label="Toggle layout view"
          >
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-pressed={viewMode === 'table'}
              title="Table view"
              className={`rounded-md p-1.5 transition ${
                viewMode === 'table'
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <LayoutList className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              aria-pressed={viewMode === 'cards'}
              title="Card view"
              className={`rounded-md p-1.5 transition ${
                viewMode === 'cards'
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Application
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="surface-card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <SearchBar value={search} onChange={setSearch} />
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:col-span-8">
            <FilterDropdown
              id="filter-status"
              label="Filter by status"
              value={status}
              onChange={setStatus}
              options={[
                { value: 'All', label: 'All statuses' },
                ...APPLICATION_STATUSES.map((s) => ({ value: s, label: s })),
              ]}
            />
            <FilterDropdown
              id="filter-employment"
              label="Filter by employment type"
              value={employmentType}
              onChange={setEmploymentType}
              options={[
                { value: 'All', label: 'All job types' },
                ...EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t })),
              ]}
            />
            <FilterDropdown
              id="filter-workmode"
              label="Filter by work mode"
              value={jobType}
              onChange={setJobType}
              options={[
                { value: 'All', label: 'All modes' },
                ...JOB_TYPES.map((t) => ({ value: t, label: t })),
              ]}
            />
            <FilterDropdown
              id="filter-sort"
              label="Sort applications"
              value={sort}
              onChange={setSort}
              options={SORT_OPTIONS}
            />
          </div>
        </div>
        {hasActiveFilters && (
          <div className="mt-3 flex justify-end border-t border-slate-100 pt-2.5">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {error ? (
        <ErrorMessage message={error} onRetry={fetchApplications} />
      ) : loading ? (
        <div className="surface-card">
          <LoadingSpinner label="Loading applications..." />
        </div>
      ) : applications.length === 0 ? (
        <div className="surface-card">
          <EmptyState
            icon={Briefcase}
            title={
              hasActiveFilters
                ? 'No matching applications found'
                : 'No applications tracked yet'
            }
            description={
              hasActiveFilters
                ? 'Try adjusting your search keywords or clearing some filters.'
                : 'Start building your pipeline by logging your first internship or job application.'
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Add Your First Application
                </button>
              )
            }
          />
        </div>
      ) : (
        <>
          {viewMode === 'table' ? (
            <div className="surface-card overflow-hidden">
              <ApplicationTable
                applications={applications}
                onEdit={handleOpenEdit}
                onDelete={setDeleteTarget}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {applications.map((app) => (
                <ApplicationCard
                  key={app._id}
                  application={app}
                  onEdit={handleOpenEdit}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-900">{pagination.page}</span> of{' '}
                <span className="font-semibold text-slate-900">{pagination.totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editingApp ? 'Edit Application' : 'Add New Application'}
        subtitle={
          editingApp
            ? `Update details for ${editingApp.companyName}`
            : 'Fill in company, position, compensation, and notes.'
        }
      >
        <ApplicationForm
          initialData={editingApp}
          onSubmit={handleSave}
          onCancel={() => setFormOpen(false)}
          loading={saving}
          submitLabel={editingApp ? 'Save Changes' : 'Add Application'}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete application?"
        message={`This will permanently delete your application to ${deleteTarget?.companyName} (${deleteTarget?.jobTitle}) and any linked interviews.`}
        confirmLabel="Delete application"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
};
