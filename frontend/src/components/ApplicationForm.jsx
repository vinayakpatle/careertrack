import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  EMPLOYMENT_TYPES,
} from '../utils/constants';
import { formatDateInput, isValidHttpUrl } from '../utils/formatters';

const buildInitialState = (initialData) => ({
  companyName: initialData?.companyName || '',
  jobTitle: initialData?.jobTitle || '',
  companyWebsite: initialData?.companyWebsite || '',
  jobUrl: initialData?.jobUrl || '',
  location: initialData?.location || '',
  jobType: initialData?.jobType || 'Remote',
  employmentType: initialData?.employmentType || 'Internship',
  salary: initialData?.salary || '',
  applicationDate:
    formatDateInput(initialData?.applicationDate) || formatDateInput(new Date()),
  status: initialData?.status || 'Applied',
  description: initialData?.description || '',
  notes: initialData?.notes || '',
});

const inputClass = (hasError) =>
  `w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
      : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/15'
  }`;

export const ApplicationForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  loading = false,
  submitLabel = 'Save Application',
}) => {
  const [form, setForm] = useState(() => buildInitialState(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(buildInitialState(initialData));
    setErrors({});
  }, [initialData]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.companyName.trim()) {
      nextErrors.companyName = 'Company name is required';
    }
    if (!form.jobTitle.trim()) {
      nextErrors.jobTitle = 'Job title is required';
    }
    if (!form.applicationDate) {
      nextErrors.applicationDate = 'Application date is required';
    }
    if (!isValidHttpUrl(form.companyWebsite)) {
      nextErrors.companyWebsite = 'Enter a valid URL starting with http:// or https://';
    }
    if (!isValidHttpUrl(form.jobUrl)) {
      nextErrors.jobUrl = 'Enter a valid URL starting with http:// or https://';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      companyName: form.companyName.trim(),
      jobTitle: form.jobTitle.trim(),
      companyWebsite: form.companyWebsite.trim(),
      jobUrl: form.jobUrl.trim(),
      location: form.location.trim(),
      salary: form.salary.trim(),
      description: form.description.trim(),
      notes: form.notes.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="companyName"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Company Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="companyName"
            type="text"
            value={form.companyName}
            onChange={(e) => handleChange('companyName', e.target.value)}
            placeholder="e.g. Frigga Cloud Labs"
            aria-invalid={Boolean(errors.companyName)}
            className={inputClass(errors.companyName)}
          />
          {errors.companyName && (
            <p className="mt-1 text-xs text-rose-600">{errors.companyName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="jobTitle"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Job Title <span className="text-rose-500">*</span>
          </label>
          <input
            id="jobTitle"
            type="text"
            value={form.jobTitle}
            onChange={(e) => handleChange('jobTitle', e.target.value)}
            placeholder="e.g. Software Developer Intern"
            aria-invalid={Boolean(errors.jobTitle)}
            className={inputClass(errors.jobTitle)}
          />
          {errors.jobTitle && (
            <p className="mt-1 text-xs text-rose-600">{errors.jobTitle}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="companyWebsite"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Company Website
          </label>
          <input
            id="companyWebsite"
            type="url"
            value={form.companyWebsite}
            onChange={(e) => handleChange('companyWebsite', e.target.value)}
            placeholder="https://example.com"
            aria-invalid={Boolean(errors.companyWebsite)}
            className={inputClass(errors.companyWebsite)}
          />
          {errors.companyWebsite && (
            <p className="mt-1 text-xs text-rose-600">{errors.companyWebsite}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="jobUrl"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Job Posting URL
          </label>
          <input
            id="jobUrl"
            type="url"
            value={form.jobUrl}
            onChange={(e) => handleChange('jobUrl', e.target.value)}
            placeholder="https://example.com/careers/role"
            aria-invalid={Boolean(errors.jobUrl)}
            className={inputClass(errors.jobUrl)}
          />
          {errors.jobUrl && (
            <p className="mt-1 text-xs text-rose-600">{errors.jobUrl}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="location"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Location
          </label>
          <input
            id="location"
            type="text"
            value={form.location}
            onChange={(e) => handleChange('location', e.target.value)}
            placeholder="e.g. Bengaluru / Remote"
            className={inputClass(false)}
          />
        </div>

        <div>
          <label
            htmlFor="jobType"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Work Mode
          </label>
          <select
            id="jobType"
            value={form.jobType}
            onChange={(e) => handleChange('jobType', e.target.value)}
            className={inputClass(false)}
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="employmentType"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Employment Type
          </label>
          <select
            id="employmentType"
            value={form.employmentType}
            onChange={(e) => handleChange('employmentType', e.target.value)}
            className={inputClass(false)}
          >
            {EMPLOYMENT_TYPES.map((type) => (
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
            htmlFor="salary"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Salary / Stipend
          </label>
          <input
            id="salary"
            type="text"
            value={form.salary}
            onChange={(e) => handleChange('salary', e.target.value)}
            placeholder="e.g. ₹25,000/mo or $80k"
            className={inputClass(false)}
          />
        </div>

        <div>
          <label
            htmlFor="applicationDate"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Application Date <span className="text-rose-500">*</span>
          </label>
          <input
            id="applicationDate"
            type="date"
            value={form.applicationDate}
            onChange={(e) => handleChange('applicationDate', e.target.value)}
            aria-invalid={Boolean(errors.applicationDate)}
            className={inputClass(errors.applicationDate)}
          />
          {errors.applicationDate && (
            <p className="mt-1 text-xs text-rose-600">{errors.applicationDate}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="status"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Status
          </label>
          <select
            id="status"
            value={form.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className={inputClass(false)}
          >
            {APPLICATION_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Job Description
        </label>
        <textarea
          id="description"
          rows={3}
          value={form.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Key responsibilities, required tech stack, or highlights..."
          className={inputClass(false)}
        />
      </div>

      <div>
        <label
          htmlFor="notes"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Personal Notes
        </label>
        <textarea
          id="notes"
          rows={2}
          value={form.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          placeholder="Referral contact, deadlines, topics to revise..."
          className={inputClass(false)}
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
};
