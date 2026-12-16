import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { getPartner } from '@/lib/data';
import { cleanOpportunity } from '@/lib/validate';
import { OPP_STATUSES } from '@/lib/constants';

async function loadAndAuthorize(id) {
  const session = await getSession();
  if (!session || !['admin', 'partner'].includes(session.role)) return { res: NextResponse.json({ error: 'Not allowed.' }, { status: 403 }) };
  const [opp] = await query(`SELECT id, partner_id, status FROM opportunities WHERE id=$1`, [id]);
  if (!opp) return { res: NextResponse.json({ error: 'Not found.' }, { status: 404 }) };
  if (session.role === 'partner' && opp.partner_id !== session.id) return { res: NextResponse.json({ error: 'Not allowed.' }, { status: 403 }) };
  return { session, opp };
}

// Edit an opportunity, or change only its status ({ status: 'closed' } etc.)
export async function PATCH(req, { params }) {
  const id = Number((await params).id);
  const { res, session, opp } = await loadAndAuthorize(id);
  if (res) return res;
  const b = await req.json().catch(() => ({}));

  // Status-only change
  if (b.statusOnly) {
    let next = b.status;
    if (!OPP_STATUSES.includes(next)) return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    if (session.role === 'partner') {
      if (!['closed', 'published'].includes(next)) return NextResponse.json({ error: 'Not allowed.' }, { status: 403 });
      if (next === 'published') {
        const partner = await getPartner(session.id);
        next = partner?.verified ? 'published' : 'pending';
      }
    }
    await query(`UPDATE opportunities SET status=$1, updated_at=now() WHERE id=$2`, [next, id]);
    return NextResponse.json({ ok: true, status: next });
  }

  const { data, error } = cleanOpportunity(b);
  if (error) return NextResponse.json({ error }, { status: 400 });

  let status = opp.status;
  let featured = null;
  if (session.role === 'partner') {
    const partner = await getPartner(session.id);
    // Edits by an unverified partner go back to the approval queue.
    if (!partner?.verified && opp.status === 'published') status = 'pending';
  } else {
    featured = !!b.featured;
  }
  await query(
    `UPDATE opportunities SET type=$1,title=$2,organization=$3,description=$4,requirements=$5,benefits=$6,
            location=$7,mode=$8,deadline=$9,apply_url=$10,status=$11,
            featured=COALESCE($12, featured), updated_at=now()
      WHERE id=$13`,
    [data.type, data.title, data.organization, data.description, data.requirements || null, data.benefits || null,
     data.location || null, data.mode, data.deadline, data.apply_url, status, featured, id]
  );
  return NextResponse.json({ ok: true, status });
}

export async function DELETE(_req, { params }) {
  const id = Number((await params).id);
  const { res } = await loadAndAuthorize(id);
  if (res) return res;
  await query(`DELETE FROM opportunities WHERE id=$1`, [id]);
  return NextResponse.json({ ok: true });
}
