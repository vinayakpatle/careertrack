import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { ApplicationForm } from '../components/ApplicationForm';
import { applicationService } from '../services/endpoints';
import { extractApiError } from '../utils/formatters';

export const AddApplicationPage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const res = await applicationService.create(payload);
      toast.success('Application added successfully');
      navigate(`/applications/${res.data.application._id}`);
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link
        to="/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Applications
      </Link>

      <div className="surface-card p-6 sm:p-8">
        <div className="mb-6 border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold text-slate-900">Add New Application</h2>
          <p className="mt-1 text-sm text-slate-500">
            Track company details, compensation, deadlines, and notes.
          </p>
        </div>

        <ApplicationForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/applications')}
          loading={submitting}
          submitLabel="Add Application"
        />
      </div>
    </div>
  );
};
