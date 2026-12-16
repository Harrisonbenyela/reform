import { notFound, redirect } from 'next/navigation';
import { requireRole } from '@/lib/auth';
import { getOpportunity, getApplicants } from '@/lib/data';
import OpportunityForm from '@/components/OpportunityForm';
import ApplicantStatus from '@/components/ApplicantStatus';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit opportunity' };

export default async function EditOpportunity({ params }) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  const session = await requireRole(['admin', 'partner'], `/manage/${rawId}`);
  const o = await getOpportunity(id);
  if (!o) notFound();
  if (session.role === 'partner' && o.partner_id !== session.id) redirect('/manage');
  const applicants = await getApplicants(id);

  return (
    <div className="container section">
      <h1>Edit opportunity</h1>
      <div className="edit-grid">
        <OpportunityForm id={id} initial={o} isAdmin={session.role === 'admin'} />
        <section>
          <h2>Applicants ({applicants.length})</h2>
          {o.apply_url && <p className="note">This opportunity also has an external apply link, so some people may apply there instead.</p>}
          {applicants.length === 0 ? (
            <p className="note">No applications received yet.</p>
          ) : (
            applicants.map((a) => (
              <div key={a.id} className="card applicant">
                <div className="applicant-head">
                  <div><strong>{a.name}</strong><br /><small>Applied {a.applied}</small></div>
                  <ApplicantStatus id={a.id} status={a.status} />
                </div>
                <p><a href={`mailto:${a.email}`}>{a.email}</a>{a.phone ? ` · ${a.phone}` : ''}</p>
                {a.cv_url && <p><a href={a.cv_url} target="_blank" rel="noopener noreferrer">CV / portfolio ↗</a></p>}
                {a.cover_note && <p className="cover">{a.cover_note}</p>}
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
