import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
// Only the publishable / anon key ever goes in the app. Never the service-role key.
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** False until the Supabase keys are in .env — the app keeps working on-device meanwhile. */
export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        // Email links come back with a one-time code we swap for a session (safer on mobile).
        flowType: 'pkce',
      },
    })
  : null;

// Refresh the session only while the app is in the foreground (saves battery and data).
if (supabase) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/**
 * Deletes the signed-in account and all of its data on the server (Edge Function
 * `delete-account`). Returns true when there was nothing to delete server-side (guest).
 */
export async function deleteAccountOnServer(): Promise<boolean> {
  if (!supabase) return true;
  const { data } = await supabase.auth.getSession();
  if (!data.session) return true;
  const { error } = await supabase.functions.invoke('delete-account', { method: 'POST' });
  if (error) return false;
  await supabase.auth.signOut({ scope: 'local' });
  return true;
}
