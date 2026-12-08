import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Lock,
  ArrowLeft,
  AlertCircle,
  Database,
  Loader2,
  Mail,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function AdminLoginPage() {
  const {
    user,
    isAdmin,
    loading,
    signIn,
    requestPasswordReset,
    authError,
    isSupabaseConfigured,
  } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');
  const [resetSentTo, setResetSentTo] = useState('');

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setLocalError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setResetSentTo('');
    setSubmitting(true);
    try {
      const { redirectTo } = await requestPasswordReset(email.trim());
      setResetSentTo(
        `Password reset email sent to ${email.trim()}. The recovery link will redirect to ${redirectTo}.`
      );
    } catch (err) {
      setLocalError(err.message || 'Could not send password reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5EFE6]/60 flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#57534E] hover:text-[#1C1917]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </Link>
        </div>

        <div className="rounded-3xl border border-[#E8DFD1] bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="space-y-2">
            <BrandLogo size="sm" />
            <h1 className="font-display text-2xl font-extrabold text-[#1C1917] pt-2">
              {mode === 'login' ? 'Administrator Login' : 'Reset Admin Password'}
            </h1>
            <p className="text-sm text-[#57534E]">
              {mode === 'login'
                ? 'Sign in with your authorized Business Owner or Developer credentials to manage menu items, photos, and business details.'
                : 'Enter your registered administrator email to receive a Supabase password recovery link.'}
            </p>
          </div>

          {!isSupabaseConfigured ? (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2.5 text-sm text-amber-950">
              <div className="flex items-center gap-2 font-bold">
                <Database className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Supabase Configuration Required</span>
              </div>
              <p className="text-xs leading-relaxed text-amber-900">
                Admin authentication and persistent menu updates require a connected Supabase
                project. To enable:
              </p>
              <ol className="list-decimal list-inside text-xs space-y-1 text-amber-900">
                <li>
                  Run <code className="bg-amber-100 px-1 rounded">supabase/schema.sql</code> in your
                  Supabase SQL Editor.
                </li>
                <li>
                  Create an admin user in <strong>Authentication → Users</strong> and insert their
                  email into <code className="bg-amber-100 px-1 rounded">public.admin_users</code>.
                </li>
                <li>
                  Copy <code className="bg-amber-100 px-1 rounded">.env.example</code> to{' '}
                  <code className="bg-amber-100 px-1 rounded">.env.local</code> and set{' '}
                  <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> and{' '}
                  <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code>.
                </li>
              </ol>
            </div>
          ) : mode === 'login' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {(localError || authError) && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 flex items-start gap-2 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{localError || authError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-bold uppercase tracking-wide text-[#44403C] mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@example.com"
                  className="w-full rounded-xl border border-[#E8DFD1] bg-[#FFFDF9] px-3.5 py-2.5 text-sm focus:border-[#C83226] focus:outline-none focus:ring-2 focus:ring-[#C83226]/15"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-bold uppercase tracking-wide text-[#44403C]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setLocalError('');
                      setResetSentTo('');
                      setMode('forgot');
                    }}
                    className="text-xs font-semibold text-[#C83226] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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
                    <span>Signing in…</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Sign In to Dashboard</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              {localError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 flex items-start gap-2 text-xs text-red-800">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{localError}</span>
                </div>
              )}

              {resetSentTo && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-3.5 py-2.5 flex items-start gap-2 text-xs text-green-900">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                  <span>{resetSentTo}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-bold uppercase tracking-wide text-[#44403C] mb-1.5"
                >
                  Admin Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@example.com"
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
                    <span>Sending Reset Link…</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Send Recovery Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLocalError('');
                  setResetSentTo('');
                  setMode('login');
                }}
                className="w-full text-center text-xs font-semibold text-[#57534E] hover:text-[#1C1917] py-1 cursor-pointer"
              >
                Back to Password Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
