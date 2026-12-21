import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  LogOut,
  Loader2,
  Eye,
  EyeOff,
  Check,
  X,
  Briefcase,
  CalendarClock,
  Award,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/endpoints';
import {
  getInitials,
  formatDate,
  evaluatePasswordStrength,
  extractApiError,
} from '../utils/formatters';

const inputClass = (hasError) =>
  `w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
      : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/15'
  }`;

export const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    applicationsCount: 0,
    interviewsCount: 0,
    offersCount: 0,
  });

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwErrors, setPwErrors] = useState({});
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await userService.getProfile();
        setProfileForm({
          name: res.data.user.name,
          email: res.data.user.email,
        });
        setStats(res.data.stats || { applicationsCount: 0, interviewsCount: 0, offersCount: 0 });
      } catch {
        // Fallback to auth context values
      }
    };
    loadProfile();
  }, []);

  const strength = evaluatePasswordStrength(pwForm.newPassword);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (profileForm.name.trim().length < 2) next.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(profileForm.email.trim())) {
      next.email = 'Enter a valid email address';
    }
    setProfileErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingProfile(true);
    try {
      const res = await userService.updateProfile({
        name: profileForm.name.trim(),
        email: profileForm.email.trim().toLowerCase(),
      });
      updateUser(res.data.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const next = {};
    if (!pwForm.currentPassword) next.currentPassword = 'Current password is required';
    if (strength.score < 4) next.newPassword = 'New password must meet all requirements';
    if (pwForm.confirmPassword !== pwForm.newPassword) {
      next.confirmPassword = 'Passwords do not match';
    }
    setPwErrors(next);
    if (Object.keys(next).length > 0) return;

    setSavingPw(true);
    try {
      await userService.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully');
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* User Summary Card */}
      <div className="surface-card p-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-sm shadow-indigo-600/20">
              {getInitials(user?.name)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
              {user?.createdAt && (
                <p className="mt-0.5 text-xs text-slate-400">
                  Member since {formatDate(user.createdAt)}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {[
              { label: 'Applications', value: stats.applicationsCount, icon: Briefcase },
              { label: 'Interviews', value: stats.interviewsCount, icon: CalendarClock },
              { label: 'Offers', value: stats.offersCount, icon: Award },
            ].map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-center"
              >
                <Icon className="mx-auto mb-1 h-4 w-4 text-indigo-600" />
                <p className="text-lg font-bold text-slate-900 tabular-nums">{value}</p>
                <p className="text-[11px] font-medium text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Update Profile */}
      <div className="surface-card p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
          <User className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-900">Profile Details</h3>
        </div>

        <form onSubmit={handleProfileSave} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={profileForm.name}
                onChange={(e) => {
                  setProfileForm((p) => ({ ...p, name: e.target.value }));
                  if (profileErrors.name) setProfileErrors((p) => ({ ...p, name: '' }));
                }}
                aria-invalid={Boolean(profileErrors.name)}
                className={inputClass(profileErrors.name)}
              />
              {profileErrors.name && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="prof-email"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                value={profileForm.email}
                onChange={(e) => {
                  setProfileForm((p) => ({ ...p, email: e.target.value }));
                  if (profileErrors.email) setProfileErrors((p) => ({ ...p, email: '' }));
                }}
                aria-invalid={Boolean(profileErrors.email)}
                className={inputClass(profileErrors.email)}
              />
              {profileErrors.email && (
                <p className="mt-1 text-xs text-rose-600">{profileErrors.email}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>

      {/* Change Password */}
      <div className="surface-card p-6">
        <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900">Change Password</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPw ? 'Hide' : 'Show'} passwords
          </button>
        </div>

        <form onSubmit={handlePasswordChange} noValidate className="space-y-4">
          <div className="max-w-md">
            <label
              htmlFor="curr-pw"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Current Password
            </label>
            <input
              id="curr-pw"
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              value={pwForm.currentPassword}
              onChange={(e) => {
                setPwForm((p) => ({ ...p, currentPassword: e.target.value }));
                if (pwErrors.currentPassword) {
                  setPwErrors((p) => ({ ...p, currentPassword: '' }));
                }
              }}
              aria-invalid={Boolean(pwErrors.currentPassword)}
              className={inputClass(pwErrors.currentPassword)}
            />
            {pwErrors.currentPassword && (
              <p className="mt-1 text-xs text-rose-600">{pwErrors.currentPassword}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-pw"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                New Password
              </label>
              <input
                id="new-pw"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                value={pwForm.newPassword}
                onChange={(e) => {
                  setPwForm((p) => ({ ...p, newPassword: e.target.value }));
                  if (pwErrors.newPassword) setPwErrors((p) => ({ ...p, newPassword: '' }));
                }}
                aria-invalid={Boolean(pwErrors.newPassword)}
                className={inputClass(pwErrors.newPassword)}
              />
              {pwErrors.newPassword && (
                <p className="mt-1 text-xs text-rose-600">{pwErrors.newPassword}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="conf-pw"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Confirm New Password
              </label>
              <input
                id="conf-pw"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                value={pwForm.confirmPassword}
                onChange={(e) => {
                  setPwForm((p) => ({ ...p, confirmPassword: e.target.value }));
                  if (pwErrors.confirmPassword) {
                    setPwErrors((p) => ({ ...p, confirmPassword: '' }));
                  }
                }}
                aria-invalid={Boolean(pwErrors.confirmPassword)}
                className={inputClass(pwErrors.confirmPassword)}
              />
              {pwErrors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">{pwErrors.confirmPassword}</p>
              )}
            </div>
          </div>

          {pwForm.newPassword && (
            <ul className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-50 p-3 text-[11px] sm:grid-cols-4">
              {strength.checks.map((c) => (
                <li
                  key={c.label}
                  className={`flex items-center gap-1 ${
                    c.passed ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {c.passed ? <Check className="h-3 w-3" /> : <X className="h-3 w-3 text-slate-400" />}
                  {c.label}
                </li>
              ))}
            </ul>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingPw}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {savingPw && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </div>
        </form>
      </div>

      {/* Sign Out Card */}
      <div className="surface-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Sign Out</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            End your current session safely on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
};
