import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

// Admin verifies / un-verifies a partner. Verified partners publish without approval.
export async function PATCH(req, { params }) {
  const session = await getSession();
  if (!session || session.role !== 'admin') return NextResponse.json({ error: 'Not allowed.' }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const verified = !!b.verified;
  await query(`UPDATE partners SET verified=$1 WHERE user_id=$2`, [verified, Number((await params).id)]);
  return NextResponse.json({ ok: true, verified });
}
