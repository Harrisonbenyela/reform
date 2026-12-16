import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { createSessionToken, setSessionCookie } from '@/lib/auth';
import { clean, isEmail, normalizeUrl } from '@/lib/validate';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const name = clean(b.name, 120);
  const email = clean(b.email, 200).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';
  const phone = clean(b.phone, 40);
  const role = b.role === 'partner' ? 'partner' : 'seeker';

  if (name.length < 2) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });

  let orgName = '', website = '', orgDescription = '';
  if (role === 'partner') {
    orgName = clean(b.orgName, 200);
    orgDescription = clean(b.orgDescription, 2000);
    const w = normalizeUrl(b.website);
    if (!orgName) return NextResponse.json({ error: 'Please enter your organisation name.' }, { status: 400 });
    if (w === null) return NextResponse.json({ error: 'The website address is not valid.' }, { status: 400 });
    website = w;
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const [user] = await query(
      `INSERT INTO users (name,email,password_hash,phone,role) VALUES ($1,$2,$3,$4,$5) RETURNING id,name,email,role`,
      [name, email, hash, phone || null, role]
    );
    if (role === 'partner') {
      await query(`INSERT INTO partners (user_id,org_name,website,description) VALUES ($1,$2,$3,$4)`,
        [user.id, orgName, website || null, orgDescription || null]);
    }
    await setSessionCookie(await createSessionToken(user));
    return NextResponse.json({ ok: true, role: user.role });
  } catch (e) {
    if (e?.code === '23505') return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: 'Could not create your account. Please try again.' }, { status: 500 });
  }
}
