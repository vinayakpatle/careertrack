import { useState, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { Modal } from '../components/Modal';
import { ApplicationForm } from '../components/ApplicationForm';
import { applicationService } from '../services/endpoints';
import { extractApiError } from '../utils/formatters';
import toast from 'react-hot-toast';

export const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const openQuickAdd = useCallback(() => setQuickAddOpen(true), []);

  const handleQuickCreate = async (payload) => {
    setSubmitting(true);
    try {
      await applicationService.create(payload);
      toast.success('Application added successfully');
      setQuickAddOpen(false);
      setRefreshTick((t) => t + 1);
    } catch (error) {
      toast.error(extractApiError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onQuickAdd={openQuickAdd}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
          onQuickAdd={openQuickAdd}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet context={{ refreshTick, openQuickAdd }} />
        </main>
      </div>

      <Modal
        isOpen={quickAddOpen}
        onClose={() => !submitting && setQuickAddOpen(false)}
        title="Add New Application"
        subtitle="Capture company, role, status, and notes in one place."
      >
        <ApplicationForm
          onSubmit={handleQuickCreate}
          onCancel={() => setQuickAddOpen(false)}
          loading={submitting}
          submitLabel="Add Application"
        />
      </Modal>
    </div>
  );
};
