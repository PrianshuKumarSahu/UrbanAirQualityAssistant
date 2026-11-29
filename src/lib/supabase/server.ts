// ============================================================================
// BreatheSafe - Server-side Supabase Client
// ============================================================================
// Used in Server Components, Route Handlers, and Server Actions.
// Integrates with Next.js cookies() for secure session management.
// ============================================================================

import { createServerClient as createSSRClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

interface CookieToSet {
  name: string;
  value: string;
  options?: CookieOptions;
}

/**
 * Creates a server-side Supabase client wired to the current request's cookies.
 * Must be called in a Server Component, Route Handler, or Server Action context.
 */
export async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. ' +
        'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.'
    );
  }

  return createSSRClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // `setAll` can throw in Server Components where the response
          // is read-only. This is safe to ignore — the middleware or
          // Route Handler will handle cookie refreshing instead.
        }
      },
    },
  });
}
