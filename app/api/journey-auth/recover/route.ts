import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
const securityHeaders = {
  'Cache-Control': 'no-store, max-age=0',
  'Referrer-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};
const goodHash = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{20,160}$/.test(v);
function page(failed = false) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Someone’s Journey | Reset password</title><style>body{margin:0;background:#0d0b12;color:#f4f0fa;font:16px/1.6 Arial,sans-serif;min-height:100dvh;display:grid;place-items:center}main{max-width:460px;width:calc(100% - 48px);text-align:center;padding:24px;box-sizing:border-box}img{width:132px;height:auto;margin-bottom:18px}section{background:#1b1526;border-radius:18px;padding:24px;border:1px solid #34264b}h1{font-size:26px;line-height:1.25;margin:0 0 12px}button{border:0;border-radius:10px;padding:15px 20px;font-size:16px;font-weight:bold;background:#dfb83f;color:#151020;width:100%;cursor:pointer}button:disabled{opacity:.45;cursor:not-allowed}a{color:#e8c34a}p{color:#ddd3ea}.ar{direction:rtl}small{color:#b9afc8}</style></head><body><main><img src="/journey-portal/app-logo.png" alt="Someone’s Journey"><section><h1>Reset your password</h1><p id="description">${failed?'This recovery link is invalid, expired, or was already used. Request a new link.':'Continue to securely verify your recovery link. You will then choose a new password.'}</p><p class="ar">${failed?'رابط الاسترجاع غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.':'تابع للتحقق من رابط الاسترجاع ثم اختر كلمة مرور جديدة.'}</p><form method="post" action="/en/api/journey-auth/recover" id="recover" ${failed?'hidden':''}><input type="hidden" name="token_hash" id="token"><button id="continue" disabled>Continue to reset password</button></form><p><a href="/app/auth/forgot-password">Request a new link / اطلب رابطًا جديدًا</a></p><small>Never share your recovery link.</small></section></main><script>const params=new URLSearchParams(location.hash.slice(1));const token=params.get('token_hash')||'';history.replaceState(null,'',location.pathname);if(/^[A-Za-z0-9_-]{20,160}$/.test(token)){document.getElementById('token').value=token;document.getElementById('continue').disabled=false;}else{document.getElementById('recover').hidden=true;document.getElementById('description').textContent='This recovery link is invalid or expired. Request a new link.';}document.getElementById('recover').addEventListener('submit',()=>{document.getElementById('continue').disabled=true;document.getElementById('continue').textContent='Verifying…';});</script></body></html>`;
  return new NextResponse(html,{status:failed?400:200,headers:{...securityHeaders,'Content-Type':'text/html; charset=utf-8'}});
}
export async function GET(){return page();}
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');
  // Some browser form submissions under strict referrer policies serialize Origin as null.
  // The browser-generated same-origin Fetch Metadata signal cannot be set by cross-site JS.
  if (origin && origin !== 'null' ? origin !== request.nextUrl.origin : fetchSite !== 'same-origin') {
    console.warn('[journey-recovery] rejected origin'); return page(true);
  }
  let token: unknown;
  try { token=(await request.formData()).get('token_hash'); } catch { return page(true); }
  if(!goodHash(token)) { console.warn('[journey-recovery] invalid token format'); return page(true); }
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url||!key) return page(true);
  const changes=new Map<string,{name:string;value:string;options:CookieOptions}>();
  const supabase=createServerClient(url,key,{cookies:{
    getAll:()=>request.cookies.getAll(),
    setAll:(values)=>{for(const item of values){request.cookies.set(item.name,item.value);changes.set(item.name,item);}},
  }});
  try {
    const {data,error}=await supabase.auth.verifyOtp({token_hash:token,type:'recovery'});
    if(error||!data.session||!data.user) { console.warn('[journey-recovery] verification rejected',error?.code??'no_session'); return page(true); }
    const response=NextResponse.redirect(new URL('/app/auth/reset-password',request.nextUrl.origin),{status:303,headers:securityHeaders});
    for(const {name,value,options} of changes.values()) response.cookies.set(name,value,options);
    return response;
  } catch { return page(true); }
}
