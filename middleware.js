import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Light gate: keeps signed-out people out of private areas. Each page/API re-checks the role too.
export async function middleware(req) {
  const token = req.cookies.get('refopps_session')?.value;
  const login = new URL('/login', req.url);
  login.searchParams.set('next', req.nextUrl.pathname);
  if (!token) return NextResponse.redirect(login);
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET || ''));
    const role = payload.role;
    const p = req.nextUrl.pathname;
    if (p.startsWith('/admin') && role !== 'admin') return NextResponse.redirect(new URL('/', req.url));
    if (p.startsWith('/manage') && !['admin', 'partner'].includes(role)) return NextResponse.redirect(new URL('/', req.url));
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(login);
  }
}

export const config = { matcher: ['/dashboard/:path*', '/manage/:path*', '/admin/:path*'] };
