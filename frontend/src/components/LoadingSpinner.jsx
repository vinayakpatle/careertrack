import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false, size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';

  const content = (
    <div
      className="flex flex-col items-center justify-center gap-2.5 text-slate-500"
      role="status"
      aria-live="polite"
    >
      <Loader2 className={`${iconSize} animate-spin text-indigo-600`} />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        {content}
      </div>
    );
  }

  return <div className="flex w-full items-center justify-center py-12">{content}</div>;
};
