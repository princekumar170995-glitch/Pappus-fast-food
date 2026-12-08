import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KeyRound,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function AdminResetPasswordPage() {
  const {
    session,
    isAdmin,
    loading,
    recoveryError,
    isSupabaseConfigured,
    updatePassword,
    clearRecoveryState,
  } = useAuth();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [updated, setUpdated] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (newPassword.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(newPassword);
      setUpdated(true);
    } catch (err) {
      setFormError(err.message || 'Unable to update password. Please request a fresh reset link.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6]/60 flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <Link
          to="/admin/login"
          onClick={() => clearRecoveryState()}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#57534E] hover:text-[#1C1917]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Admin Login</span>
        </Link>

        <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <BrandLogo size="sm" />
            <h1 className="font-display text-2xl font-extrabold text-[#1C1917] pt-2">
              Set New Password
            </h1>
            <p className="text-sm text-[#57534E]">
              Update your administrator password for Pappu&apos;s Fast Food.
            </p>
          </div>

          {!isSupabaseConfigured ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              Supabase is not configured in <code className="font-semibold">.env.local</code>.
            </div>
          ) : loading ? (
            <div className="py-10 flex flex-col items-center gap-3 text-center">
              <Loader2 className="w-7 h-7 animate-spin text-[#C83226]" />
              <p className="text-sm font-semibold text-[#57534E]">
                Verifying password recovery session…
              </p>
            </div>
          ) : updated ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-green-200 bg-green-50 p-4 flex items-start gap-3 text-sm text-green-900">
                <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Password updated successfully.</p>
                  <p className="text-xs text-green-800 mt-1">
                    Your new password is now active.
                  </p>
                </div>
              </div>

              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => navigate('/admin', { replace: true })}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C83226] hover:bg-[#A5241A] text-white px-5 py-3 text-sm font-bold cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Continue to Admin Dashboard</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/admin/login', { replace: true })}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1C1917] text-white px-5 py-3 text-sm font-bold cursor-pointer"
                >
                  <span>Go to Admin Login</span>
                </button>
              )}
            </div>
          ) : recoveryError || !session ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 flex items-start gap-2.5 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Recovery session not found or expired</p>
                  <p className="mt-1">
                    {recoveryError ||
                      'Open the password reset link directly from your email, or request a new reset link from the login page.'}
                  </p>
                </div>
              </div>
              <Link
                to="/admin/login"
                onClick={() => clearRecoveryState()}
                className="w-full inline-flex items-center justify-center rounded-xl bg-[#C83226] hover:bg-[#A5241A] text-white px-5 py-3 text-sm font-bold"
              >
                Request New Reset Link
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-xl bg-[#F5EFE6]/70 px-3.5 py-2.5 text-xs text-[#44403C]">
                Recovery session active for{' '}
                <span className="font-bold text-[#1C1917]">{session.user?.email}</span>
              </div>

              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 flex items-start gap-2 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="new-password"
                  className="block text-xs font-bold uppercase tracking-wide text-[#44403C] mb-1.5"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#E8DFD1] bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#C83226] focus:outline-none focus:ring-2 focus:ring-[#C83226]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-bold uppercase tracking-wide text-[#44403C] mb-1.5"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full rounded-xl border border-[#E8DFD1] bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#C83226] focus:outline-none focus:ring-2 focus:ring-[#C83226]/15"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C83226] hover:bg-[#A5241A] disabled:opacity-60 text-white px-5 py-3 text-sm font-bold shadow-sm transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Password…</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Update Password</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
