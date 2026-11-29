import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizeSafeRedirect, getErrorMessage } from '@/lib/utils';

export const dynamic = 'force-dynamic';

/**
 * GET /auth/callback
 * Exchanges Supabase OAuth/Magic-Link authorization code for a session
 * and safely redirects within the application origin.
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const next = sanitizeSafeRedirect(requestUrl.searchParams.get('next'), '/dashboard');

  if (code) {
    try {
      const supabase = await createServerSupabaseClient();
      await supabase.auth.exchangeCodeForSession(code);
    } catch (error: unknown) {
      console.error(
        '[Auth Callback] Error exchanging code for session:',
        getErrorMessage(error)
      );
    }
  }

  return NextResponse.redirect(new URL(next, requestUrl.origin));
}
