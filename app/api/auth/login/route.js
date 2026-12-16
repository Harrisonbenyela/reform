import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { createSessionToken, setSessionCookie } from '@/lib/auth';
import { clean } from '@/lib/validate';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const email = clean(b.email, 200).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';
  try {
    const [user] = await query(`SELECT id,name,email,role,password_hash FROM users WHERE email=$1`, [email]);
    const ok = user && (await bcrypt.compare(password, user.password_hash));
    if (!ok) return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
    await setSessionCookie(await createSessionToken(user));
    return NextResponse.json({ ok: true, role: user.role });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Could not sign you in. Please try again.' }, { status: 500 });
  }
}
