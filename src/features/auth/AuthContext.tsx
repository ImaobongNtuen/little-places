import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

import { normalizeHandle } from './handle';

export type Profile = {
  id: string;
  handle: string | null;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
};

type Result = { ok: true } | { ok: false; error: string };

type AuthState = {
  /** False until the Supabase keys are in .env; the app then stays guest-only. */
  configured: boolean;
  /** True while we check for a saved session on launch. */
  loading: boolean;
  session: Session | null;
  email: string | null;
  profile: Profile | null;
  /** Emails a 6-digit code (and a link) to sign up or log in. */
  sendCode: (email: string) => Promise<Result>;
  verifyCode: (email: string, code: string) => Promise<Result>;
  /** Finishes a sign-in from the email link (PKCE code in the URL). */
  finishFromLink: (code: string) => Promise<Result>;
  saveProfile: (
    patch: Partial<Pick<Profile, 'display_name' | 'handle' | 'bio'>>,
  ) => Promise<Result>;
  /** True if no one else has this @handle. */
  isHandleFree: (handle: string) => Promise<boolean>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

const OFFLINE: Result = { ok: false, error: 'Accounts aren’t switched on yet.' };

/** Turns Supabase errors into something a person can act on. */
function friendly(error: { message?: string; code?: string; status?: number }): string {
  const msg = (error.message ?? '').toLowerCase();
  if (error.status === 429 || msg.includes('rate limit') || msg.includes('security purposes'))
    return 'Too many emails just now. Wait a minute, then try again.';
  if (msg.includes('expired') || msg.includes('invalid'))
    return 'That code didn’t work. Check it, or ask for a new one.';
  if (msg.includes('email')) return 'That email doesn’t look right.';
  if (msg.includes('network') || msg.includes('fetch'))
    return 'Can’t reach the internet. Check your connection.';
  return 'Something went wrong. Please try again.';
}

/**
 * Accounts with Supabase Auth: email code (or link) sign-up / log-in, the person's public
 * profile (name, @handle, bio), and sign-out. Guests keep using the app as before.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadProfile = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data } = await supabase
      .from('profiles')
      .select('id, handle, display_name, bio, avatar_url')
      .eq('id', userId)
      .maybeSingle();
    setProfile((data as Profile | null) ?? null);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      if (data.session) loadProfile(data.session.user.id).finally(() => setLoading(false));
      else setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next) loadProfile(next.user.id);
      else setProfile(null);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const sendCode = useCallback(async (email: string): Promise<Result> => {
    if (!supabase) return OFFLINE;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: Linking.createURL('auth/callback') },
    });
    return error ? { ok: false, error: friendly(error) } : { ok: true };
  }, []);

  const verifyCode = useCallback(async (email: string, code: string): Promise<Result> => {
    if (!supabase) return OFFLINE;
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: 'email',
    });
    return error ? { ok: false, error: friendly(error) } : { ok: true };
  }, []);

  const finishFromLink = useCallback(async (code: string): Promise<Result> => {
    if (!supabase) return OFFLINE;
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return error ? { ok: false, error: friendly(error) } : { ok: true };
  }, []);

  const saveProfile = useCallback<AuthState['saveProfile']>(
    async (patch) => {
      if (!supabase || !session) return OFFLINE;
      const clean = {
        ...patch,
        ...(patch.handle ? { handle: normalizeHandle(patch.handle) } : {}),
      };
      const { data, error } = await supabase
        .from('profiles')
        .update(clean)
        .eq('id', session.user.id)
        .select('id, handle, display_name, bio, avatar_url')
        .single();
      if (error) {
        if (error.code === '23505') return { ok: false, error: 'That @handle is taken.' };
        if (error.code === '23514') return { ok: false, error: 'That doesn’t fit the rules.' };
        return { ok: false, error: friendly(error) };
      }
      setProfile(data as Profile);
      return { ok: true };
    },
    [session],
  );

  const isHandleFree = useCallback(
    async (handle: string) => {
      if (!supabase) return false;
      const { data } = await supabase
        .from('profiles')
        .select('id')
        .eq('handle', normalizeHandle(handle))
        .limit(1);
      return !data?.length || data[0]?.id === session?.user.id;
    },
    [session],
  );

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut({ scope: 'local' });
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      email: session?.user.email ?? null,
      profile,
      sendCode,
      verifyCode,
      finishFromLink,
      saveProfile,
      isHandleFree,
      signOut,
    }),
    [
      loading,
      session,
      profile,
      sendCode,
      verifyCode,
      finishFromLink,
      saveProfile,
      isHandleFree,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
