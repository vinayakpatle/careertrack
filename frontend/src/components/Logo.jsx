import { BriefcaseBusiness } from 'lucide-react';

export const Logo = ({ dark = false, size = 'md' }) => {
  const iconBox =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-lg';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} flex items-center justify-center bg-indigo-600 text-white shadow-sm shadow-indigo-600/25`}
      >
        <BriefcaseBusiness className={iconSize} strokeWidth={2.2} />
      </div>
      <span
        className={`${textSize} font-bold tracking-tight ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        Career<span className="text-indigo-500">Track</span>
      </span>
    </div>
  );
};
