import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { clean, normalizeUrl } from '@/lib/validate';

// A signed-in job/scholarship seeker applies to an opportunity
export async function POST(req) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Please log in to apply.' }, { status: 401 });
  if (session.role !== 'seeker') return NextResponse.json({ error: 'Only applicant accounts can apply.' }, { status: 403 });

  const b = await req.json().catch(() => ({}));
  const opportunityId = Number(b.opportunityId);
  const phone = clean(b.phone, 40);
  const coverNote = clean(b.coverNote, 4000);
  const cvUrl = normalizeUrl(b.cvUrl);
  if (!Number.isInteger(opportunityId)) return NextResponse.json({ error: 'Invalid opportunity.' }, { status: 400 });
  if (cvUrl === null) return NextResponse.json({ error: 'The CV / portfolio link is not a valid web address.' }, { status: 400 });
  if (coverNote.length < 10) return NextResponse.json({ error: 'Please tell them a little about yourself (at least a sentence).' }, { status: 400 });

  const [opp] = await query(
    `SELECT id FROM opportunities WHERE id=$1 AND status='published' AND (deadline IS NULL OR deadline >= CURRENT_DATE)`,
    [opportunityId]
  );
  if (!opp) return NextResponse.json({ error: 'This opportunity is no longer open.' }, { status: 400 });

  try {
    await query(
      `INSERT INTO applications (opportunity_id,user_id,phone,cv_url,cover_note) VALUES ($1,$2,$3,$4,$5)`,
      [opportunityId, session.id, phone || null, cvUrl || null, coverNote]
    );
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e?.code === '23505') return NextResponse.json({ error: 'You have already applied to this opportunity.' }, { status: 409 });
    console.error(e);
    return NextResponse.json({ error: 'Could not submit your application. Please try again.' }, { status: 500 });
  }
}
