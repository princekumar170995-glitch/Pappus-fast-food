import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  supabase,
  isSupabaseConfigured,
  getPasswordRecoveryRedirectUrl,
  inspectAuthCallbackInUrl,
} from '../lib/supabase';

const AuthContext = createContext(null);

// Capture callback params at module load time before HashRouter normalizes window.location.hash
const INITIAL_URL_CALLBACK = inspectAuthCallbackInUrl();

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminProfile, setAdminProfile] = useState(null);
  const [adminsList, setAdminsList] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(
    INITIAL_URL_CALLBACK.isRecovery
  );
  const [recoveryError, setRecoveryError] = useState(
    INITIAL_URL_CALLBACK.errorDescription || ''
  );

  const verifyAdminRole = useCallback(async (currentSession) => {
    if (!currentSession?.user?.email || !supabase) {
      setIsAdmin(false);
      setAdminProfile(null);
      setAdminsList([]);
      return false;
    }

    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('email, display_name, role_label, created_at')
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Admin verification error:', error);
        setIsAdmin(false);
        setAdminProfile(null);
        setAdminsList([]);
        return false;
      }

      const currentEmail = currentSession.user.email.toLowerCase();
      const matched = (data || []).find(
        (row) => row.email?.toLowerCase() === currentEmail
      );
      const allowed = Boolean(matched);
      setIsAdmin(allowed);
      setAdminProfile(matched || null);
      setAdminsList(allowed ? data || [] : []);
      return allowed;
    } catch {
      setIsAdmin(false);
      setAdminProfile(null);
      setAdminsList([]);
      return false;
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;
      setSession(newSession);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        setRecoveryError('');
      }

      if (newSession) {
        await verifyAdminRole(newSession);
      } else {
        setIsAdmin(false);
        setAdminProfile(null);
        setAdminsList([]);
      }
      if (mounted) setLoading(false);
    });

    supabase.auth.getSession().then(async ({ data, error }) => {
      if (!mounted) return;
      if (error) {
        setRecoveryError((prev) => prev || error.message);
      }
      const currentSession = data?.session || null;
      setSession(currentSession);
      if (currentSession) {
        await verifyAdminRole(currentSession);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [verifyAdminRole]);

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase is not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local first.'
      );
    }
    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    const allowed = await verifyAdminRole(data.session);
    if (!allowed) {
      await supabase.auth.signOut();
      const msg =
        'This account is authenticated, but not authorized in public.admin_users. Add your email to admin_users in Supabase SQL Editor.';
      setAuthError(msg);
      throw new Error(msg);
    }
    return data;
  };

  const requestPasswordReset = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        'Supabase is not configured. Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local first.'
      );
    }
    const redirectTo = getPasswordRecoveryRedirectUrl();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) throw error;
    return { redirectTo };
  };

  const updatePassword = async (newPassword) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.');
    }
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
    setIsPasswordRecovery(false);
    setRecoveryError('');
    if (data?.user) {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session) {
        setSession(sessionData.session);
        await verifyAdminRole(sessionData.session);
      }
    }
    return data;
  };

  const clearRecoveryState = () => {
    setIsPasswordRecovery(false);
    setRecoveryError('');
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
    setAdminProfile(null);
    setAdminsList([]);
    setIsPasswordRecovery(false);
    setRecoveryError('');
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        isAdmin,
        adminProfile,
        adminsList,
        loading,
        authError,
        isPasswordRecovery,
        recoveryError,
        initialCallbackActive:
          INITIAL_URL_CALLBACK.isRecovery ||
          INITIAL_URL_CALLBACK.hasAccessToken ||
          INITIAL_URL_CALLBACK.hasAuthCode,
        isSupabaseConfigured,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
        clearRecoveryState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
