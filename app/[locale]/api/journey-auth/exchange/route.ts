import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export async function POST(request: NextRequest) {
  // The code and its PKCE verifier belong to the same first-party browser.
  const origin = request.headers.get('origin');
  if (origin !== request.nextUrl.origin) return NextResponse.json({ error: 'origin' }, { status: 403 });
  let code: unknown;
  try { code = (await request.json()).code } catch { return NextResponse.json({ error: 'invalid_request' }, { status: 400 }); }
  if (typeof code !== 'string' || !/^[A-Za-z0-9_-]{20,160}$/.test(code)) {
    return NextResponse.json({ error: 'invalid_code' }, { status: 400 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  const changes = new Map<string, { name: string; value: string; options: CookieOptions }>();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (values) => {
        for (const item of values) {
          request.cookies.set(item.name, item.value);
          changes.set(item.name, item);
        }
      },
    },
  });
  try {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error || !data.session || !data.user) {
      // Keep the provider's tokens and authorization code out of logs and responses.
      console.warn('[journey-auth-exchange] rejected', error?.code ?? 'no_session');
      return NextResponse.json({ error: 'exchange_failed' }, { status: 400 });
    }
    const kind = (data as typeof data & { redirectType?: string }).redirectType === 'recovery' ? 'recovery' : 'signin';
    const response = NextResponse.json({ kind }, { headers: { 'Cache-Control': 'no-store' } });
    for (const { name, value, options } of changes.values()) response.cookies.set(name, value, options);
    return response;
  } catch {
    console.warn('[journey-auth-exchange] request failed');
    return NextResponse.json({ error: 'exchange_failed' }, { status: 502 });
  }
}
