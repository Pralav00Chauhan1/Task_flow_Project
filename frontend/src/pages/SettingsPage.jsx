import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Check,
  Loader2,
  Lock,
  LogOut,
  Sliders,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { user, updateProfile, changePassword, logout } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: '',
    jobTitle: '',
    bio: '',
  });

  const [prefsForm, setPrefsForm] = useState({
    emailDigest: true,
    dueReminders: true,
    defaultView: 'list',
    defaultPriority: 'Medium',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState({ type: '', message: '' });

  const [prefsSaving, setPrefsSaving] = useState(false);
  const [prefsStatus, setPrefsStatus] = useState({ type: '', message: '' });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState({
    type: '',
    message: '',
  });

  useEffect(() => {
    if (!user) return;
    setProfileForm({
      name: user.name || '',
      jobTitle: user.jobTitle || '',
      bio: user.bio || '',
    });
    setPrefsForm({
      emailDigest: user.preferences?.emailDigest ?? true,
      dueReminders: user.preferences?.dueReminders ?? true,
      defaultView: user.preferences?.defaultView || 'list',
      defaultPriority: user.preferences?.defaultPriority || 'Medium',
    });
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      setProfileStatus({
        type: 'error',
        message: 'Name must be at least 2 characters.',
      });
      return;
    }

    setProfileSaving(true);
    setProfileStatus({ type: '', message: '' });
    try {
      await updateProfile({
        name: profileForm.name.trim(),
        jobTitle: profileForm.jobTitle.trim(),
        bio: profileForm.bio.trim(),
      });
      setProfileStatus({
        type: 'success',
        message: 'Profile saved to database.',
      });
    } catch (err) {
      setProfileStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update profile.',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePrefsSave = async (e) => {
    e.preventDefault();
    setPrefsSaving(true);
    setPrefsStatus({ type: '', message: '' });
    try {
      await updateProfile({ preferences: prefsForm });
      setPrefsStatus({
        type: 'success',
        message: 'Preferences saved.',
      });
    } catch (err) {
      setPrefsStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to save preferences.',
      });
    } finally {
      setPrefsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordStatus({ type: '', message: '' });

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordStatus({
        type: 'error',
        message: 'Please fill in both current and new passwords.',
      });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordStatus({
        type: 'error',
        message: 'New password must be at least 6 characters.',
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({
        type: 'error',
        message: 'New passwords do not match.',
      });
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setPasswordStatus({
        type: 'success',
        message: 'Password updated successfully.',
      });
    } catch (err) {
      setPasswordStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update password.',
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const renderFeedback = (status) => {
    if (!status.message) return null;
    if (status.type === 'error') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {status.message}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
        <Check className="h-4 w-4 shrink-0" />
        {status.message}
      </span>
    );
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Profile &amp; Settings
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile, password, notifications, and workspace preferences.
        </p>
      </div>

      {/* 1. Profile Information */}
      <form
        onSubmit={handleProfileSave}
        className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <User className="h-4 w-4 text-indigo-600" />
          <h3 className="text-base font-semibold text-slate-900">
            Profile Information
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={profileForm.name}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, name: e.target.value }))
              }
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Job Title / Role
            </label>
            <input
              type="text"
              value={profileForm.jobTitle}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, jobTitle: e.target.value }))
              }
              placeholder="e.g. Product Lead, Full-Stack Developer"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Bio
            </label>
            <textarea
              rows={2}
              value={profileForm.bio}
              onChange={(e) =>
                setProfileForm((p) => ({ ...p, bio: e.target.value }))
              }
              placeholder="A short note about your focus or team..."
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 resize-none"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <div>{renderFeedback(profileStatus)}</div>
          <button
            type="submit"
            disabled={profileSaving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
          >
            {profileSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Profile
          </button>
        </div>
      </form>

      {/* 2. Change Password */}
      <form
        onSubmit={handlePasswordSubmit}
        className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <Lock className="h-4 w-4 text-indigo-600" />
          <h3 className="text-base font-semibold text-slate-900">
            Change Password
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({
                  ...p,
                  currentPassword: e.target.value,
                }))
              }
              placeholder="••••••••"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              placeholder="Min. 6 characters"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm((p) => ({
                  ...p,
                  confirmPassword: e.target.value,
                }))
              }
              placeholder="Re-enter password"
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <div>{renderFeedback(passwordStatus)}</div>
          <button
            type="submit"
            disabled={passwordSaving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
          >
            {passwordSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Update Password
          </button>
        </div>
      </form>

      {/* 3. Notification & Application Preferences */}
      <form
        onSubmit={handlePrefsSave}
        className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-5"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <Bell className="h-4 w-4 text-indigo-600" />
          <h3 className="text-base font-semibold text-slate-900">
            Notification &amp; Application Preferences
          </h3>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-900">
                Daily Productivity Digest
              </p>
              <p className="text-xs text-slate-500">
                Receive a morning summary of tasks due today.
              </p>
            </div>
            <input
              type="checkbox"
              checked={prefsForm.emailDigest}
              onChange={(e) =>
                setPrefsForm((p) => ({ ...p, emailDigest: e.target.checked }))
              }
              className="h-4 w-4 accent-indigo-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-900">
                Upcoming Deadline Reminders
              </p>
              <p className="text-xs text-slate-500">
                Highlight upcoming deadlines in your notification tray.
              </p>
            </div>
            <input
              type="checkbox"
              checked={prefsForm.dueReminders}
              onChange={(e) =>
                setPrefsForm((p) => ({ ...p, dueReminders: e.target.checked }))
              }
              className="h-4 w-4 accent-indigo-600 rounded"
            />
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 mb-1.5">
              <Sliders className="h-3.5 w-3.5 text-slate-400" />
              Default My Tasks View
            </label>
            <select
              value={prefsForm.defaultView}
              onChange={(e) =>
                setPrefsForm((p) => ({ ...p, defaultView: e.target.value }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
            >
              <option value="list">List View</option>
              <option value="grid">Grid View</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Default New Task Priority
            </label>
            <select
              value={prefsForm.defaultPriority}
              onChange={(e) =>
                setPrefsForm((p) => ({ ...p, defaultPriority: e.target.value }))
              }
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <div>{renderFeedback(prefsStatus)}</div>
          <button
            type="submit"
            disabled={prefsSaving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
          >
            {prefsSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Preferences
          </button>
        </div>
      </form>

      {/* 4. Account Session & Logout */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Account Session
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Signed in as <span className="font-medium text-slate-700">{user?.email}</span>
            {user?.role ? ` • Role: ${user.role}` : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 text-sm font-medium transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
