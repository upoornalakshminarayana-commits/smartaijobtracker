import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

// Validate env vars at startup
if (!supabaseUrl || !supabaseAnonKey) {
    console.warn(
        '[Supabase] ⚠️ Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in .env.\n' +
        'Supabase features will be disabled. App will fall back to local storage.'
    );
}

/**
 * Supabase client — gracefully returns null if env vars are missing,
 * preventing app crashes when Supabase is not configured.
 */
export const supabase: SupabaseClient | null =
    supabaseUrl && supabaseAnonKey
        ? createClient(supabaseUrl, supabaseAnonKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
            },
        })
        : null;

/**
 * Safe Supabase query helper.
 * Returns { data, error } — error will be set if Supabase is not configured.
 */
export async function supabaseQuery<T>(
    queryFn: (client: SupabaseClient) => Promise<{ data: T | null; error: any }>
): Promise<{ data: T | null; error: string | null }> {
    if (!supabase) {
        return { data: null, error: 'Supabase not configured — check your .env file.' };
    }
    try {
        const { data, error } = await queryFn(supabase);
        if (error) {
            console.error('[Supabase] Query error:', error.message);
            return { data: null, error: error.message };
        }
        return { data, error: null };
    } catch (err: any) {
        console.error('[Supabase] Unexpected error:', err);
        return { data: null, error: err.message || 'Unexpected Supabase error' };
    }
}

/**
 * Check Supabase connection health.
 * Returns true if connected, false otherwise.
 */
export async function checkSupabaseHealth(): Promise<{ connected: boolean; error?: string }> {
    if (!supabase) {
        return { connected: false, error: 'Supabase client not initialized' };
    }
    try {
        // Ping via a lightweight session check
        const { error } = await supabase.auth.getSession();
        if (error) return { connected: false, error: error.message };
        return { connected: true };
    } catch (err: any) {
        return { connected: false, error: err.message };
    }
}

export default supabase;
