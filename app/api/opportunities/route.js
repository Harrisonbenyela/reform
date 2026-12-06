import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { getPartner } from '@/lib/data';
import { cleanOpportunity } from '@/lib/validate';

// Create an opportunity (admin or partner)
export async function POST(req) {
  const session = await getSession();
  if (!session || !['admin', 'partner'].includes(session.role)) {
    return NextResponse.json({ error: 'Not allowed.' }, { status: 403 });
  }
  const b = await req.json().catch(() => ({}));
  const { data, error } = cleanOpportunity(b);
  if (error) return NextResponse.json({ error }, { status: 400 });

  let partnerId = null;
  let status = 'published';
  if (session.role === 'partner') {
    const partner = await getPartner(session.id);
    if (!partner) return NextResponse.json({ error: 'Partner profile not found.' }, { status: 400 });
    partnerId = session.id;
    // Verified partners publish immediately; others wait for admin approval.
    status = partner.verified ? 'published' : 'pending';
    if (!data.organization) data.organization = partner.org_name;
  }
  const featured = session.role === 'admin' && !!b.featured;

  const [row] = await query(
    `INSERT INTO opportunities
       (partner_id,created_by,type,title,organization,description,requirements,benefits,location,mode,deadline,apply_url,status,featured)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id,status`,
    [partnerId, session.id, data.type, data.title, data.organization, data.description, data.requirements || null,
     data.benefits || null, data.location || null, data.mode, data.deadline, data.apply_url, status, featured]
  );
  return NextResponse.json({ ok: true, id: row.id, status: row.status });
}
