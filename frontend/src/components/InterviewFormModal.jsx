import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from './Modal';
import { INTERVIEW_TYPES, INTERVIEW_STATUSES } from '../utils/constants';
import { formatDateInput, isValidHttpUrl } from '../utils/formatters';

const inputClass = (hasError) =>
  `w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
      : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/15'
  }`;

export const InterviewFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  applications = [],
  initialData = null,
  defaultApplicationId = '',
  loading = false,
}) => {
  const buildState = () => ({
    application:
      initialData?.application?._id ||
      initialData?.application ||
      defaultApplicationId ||
      applications[0]?._id ||
      '',
    round: initialData?.round || '',
    interviewType: initialData?.interviewType || 'Technical',
    interviewDate:
      formatDateInput(initialData?.interviewDate) || formatDateInput(new Date()),
    interviewTime: initialData?.interviewTime || '',
    meetingLink: initialData?.meetingLink || '',
    status: initialData?.status || 'Scheduled',
    notes: initialData?.notes || '',
  });

  const [form, setForm] = useState(buildState);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(buildState());
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialData, defaultApplicationId]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.application) nextErrors.application = 'Please select an application';
    if (!form.round.trim()) nextErrors.round = 'Interview round name is required';
    if (!form.interviewDate) nextErrors.interviewDate = 'Interview date is required';
    if (!isValidHttpUrl(form.meetingLink)) {
      nextErrors.meetingLink = 'Enter a valid URL starting with http:// or https://';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      ...form,
      round: form.round.trim(),
      interviewTime: form.interviewTime.trim(),
      meetingLink: form.meetingLink.trim(),
      notes: form.notes.trim(),
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !loading && onClose()}
      title={initialData ? 'Edit Interview' : 'Schedule Interview'}
      subtitle="Link an interview round to an application and keep meeting details handy."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="int-application"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Application <span className="text-rose-500">*</span>
          </label>
          <select
            id="int-application"
            value={form.application}
            onChange={(e) => handleChange('application', e.target.value)}
            disabled={Boolean(defaultApplicationId) && !initialData}
            aria-invalid={Boolean(errors.application)}
            className={`${inputClass(errors.application)} disabled:bg-slate-50`}
          >
            <option value="">Select an application...</option>
            {applications.map((app) => (
              <option key={app._id} value={app._id}>
                {app.companyName} — {app.jobTitle}
              </option>
            ))}
          </select>
          {errors.application && (
            <p className="mt-1 text-xs text-rose-600">{errors.application}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="int-round"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Interview Round <span className="text-rose-500">*</span>
            </label>
            <input
              id="int-round"
              type="text"
              value={form.round}
              onChange={(e) => handleChange('round', e.target.value)}
              placeholder="e.g. Round 1 – Technical"
              aria-invalid={Boolean(errors.round)}
              className={inputClass(errors.round)}
            />
            {errors.round && (
              <p className="mt-1 text-xs text-rose-600">{errors.round}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="int-type"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Interview Type
            </label>
            <select
              id="int-type"
              value={form.interviewType}
              onChange={(e) => handleChange('interviewType', e.target.value)}
              className={inputClass(false)}
            >
              {INTERVIEW_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="int-date"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="int-date"
              type="date"
              value={form.interviewDate}
              onChange={(e) => handleChange('interviewDate', e.target.value)}
              aria-invalid={Boolean(errors.interviewDate)}
              className={inputClass(errors.interviewDate)}
            />
            {errors.interviewDate && (
              <p className="mt-1 text-xs text-rose-600">{errors.interviewDate}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="int-time"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Time
            </label>
            <input
              id="int-time"
              type="time"
              value={form.interviewTime}
              onChange={(e) => handleChange('interviewTime', e.target.value)}
              className={inputClass(false)}
            />
          </div>

          <div>
            <label
              htmlFor="int-status"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Status
            </label>
            <select
              id="int-status"
              value={form.status}
              onChange={(e) => handleChange('status', e.target.value)}
              className={inputClass(false)}
            >
              {INTERVIEW_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="int-link"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Meeting Link
          </label>
          <input
            id="int-link"
            type="url"
            value={form.meetingLink}
            onChange={(e) => handleChange('meetingLink', e.target.value)}
            placeholder="https://meet.google.com/..."
            aria-invalid={Boolean(errors.meetingLink)}
            className={inputClass(errors.meetingLink)}
          />
          {errors.meetingLink && (
            <p className="mt-1 text-xs text-rose-600">{errors.meetingLink}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="int-notes"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Preparation Notes
          </label>
          <textarea
            id="int-notes"
            rows={3}
            value={form.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            placeholder="Topics to review, interviewer names, questions to ask..."
            className={inputClass(false)}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {initialData ? 'Save Changes' : 'Schedule Interview'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
