import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { APP_STATUSES } from '@/lib/constants';

// Admin, or the partner who owns the opportunity, updates an applicant's status
export async function PATCH(req, { params }) {
  const session = await getSession();
  if (!session || !['admin', 'partner'].includes(session.role)) return NextResponse.json({ error: 'Not allowed.' }, { status: 403 });
  const id = Number((await params).id);
  const b = await req.json().catch(() => ({}));
  if (!APP_STATUSES.includes(b.status)) return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });

  const [row] = await query(
    `SELECT a.id, o.partner_id FROM applications a JOIN opportunities o ON o.id=a.opportunity_id WHERE a.id=$1`, [id]
  );
  if (!row) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  if (session.role === 'partner' && row.partner_id !== session.id) return NextResponse.json({ error: 'Not allowed.' }, { status: 403 });

  await query(`UPDATE applications SET status=$1 WHERE id=$2`, [b.status, id]);
  return NextResponse.json({ ok: true });
}
