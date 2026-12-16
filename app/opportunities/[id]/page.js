import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getOpportunity, myApplicationFor } from '@/lib/data';
import { typeInfo, modeLabel } from '@/lib/constants';
import ApplyForm from '@/components/ApplyForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  try {
    const o = await getOpportunity(Number((await params).id));
    return { title: o?.title || 'Opportunity' };
  } catch { return { title: 'Opportunity' }; }
}

const Lines = ({ text }) => text.split(/\n{2,}/).map((p, i) => <p key={i} style={{ whiteSpace: 'pre-line' }}>{p}</p>);

export default async function OpportunityPage({ params }) {
  const id = Number((await params).id);
  const [o, session] = await Promise.all([getOpportunity(id), getSession()]);
  if (!o) notFound();

  const isOwner = session && (session.role === 'admin' || (session.role === 'partner' && session.id === o.partner_id));
  if (o.status !== 'published' && !isOwner) notFound();

  const today = new Date().toISOString().slice(0, 10);
  const expired = o.deadline && o.deadline < today;
  const open = o.status === 'published' && !expired;
  const t = typeInfo(o.type);
  const existing = session?.role === 'seeker' ? await myApplicationFor(session.id, id) : null;

  return (
    <div className="container section detail">
      <Link href="/opportunities" className="back">← All opportunities</Link>
      {o.status !== 'published' && <p className="note">Preview – this opportunity is <strong>{o.status}</strong> and not visible to the public.</p>}

      <div className="detail-grid">
        <article>
          <span className={`tag tag-${o.type}`}>{t.icon} {t.single}</span>
          <h1>{o.title}</h1>
          <p className="org big">{o.organization}{o.partner_verified && <span className="verified"> ✔ Verified partner</span>}</p>
          <p className="meta">
            {o.location && <span>📍 {o.location}</span>}
            <span>🖥 {modeLabel(o.mode)}</span>
            <span>⏰ {o.deadline ? `Deadline: ${o.deadline}` : 'Open application'}</span>
          </p>
          {o.benefits && <p className="benefit"><strong>What you get:</strong> {o.benefits}</p>}
          <h2>About this opportunity</h2>
          <Lines text={o.description} />
          {o.requirements && (<><h2>Requirements</h2><Lines text={o.requirements} /></>)}
        </article>

        <aside className="card apply">
          {!open ? (
            <p className="note">{expired ? 'The deadline for this opportunity has passed.' : 'Applications are closed.'}</p>
          ) : !session ? (
            <>
              <h3>Interested?</h3>
              <p>Create a free account or log in to apply.</p>
              <Link className="btn" href={`/login?next=/opportunities/${id}`}>Log in to apply</Link>
              <p className="alt">No account? <Link href="/register">Sign up</Link></p>
            </>
          ) : session.role !== 'seeker' ? (
            <p className="note">Partner and admin accounts cannot apply. Use an applicant account to apply.</p>
          ) : existing ? (
            <>
              <h3>Application sent ✔</h3>
              <p>Status: <strong className={`status status-${existing.status}`}>{existing.status}</strong></p>
              <Link href="/dashboard">View my applications</Link>
            </>
          ) : (
            <ApplyForm opportunityId={id} />
          )}
          {open && o.apply_url && (
            <p className="alt"><a href={o.apply_url} target="_blank" rel="noopener noreferrer">Or apply on the provider's website ↗</a></p>
          )}
        </aside>
      </div>
    </div>
  );
}
