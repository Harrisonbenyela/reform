import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { manageOpportunities, getPartner, adminStats } from '@/lib/data';
import { typeInfo } from '@/lib/constants';
import ManageActions from '@/components/ManageActions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard' };

const NOTICES = {
  pending: 'Saved. Your opportunity is waiting for admin approval and will appear on the site once approved.',
  published: 'Saved and live on the site.',
  closed: 'Saved.', rejected: 'Saved.', saved: 'Saved.',
};

export default async function Manage({ searchParams }) {
  const session = await requireRole(['admin', 'partner'], '/manage');
  const isAdmin = session.role === 'admin';
  const [rows, partner, stats] = await Promise.all([
    manageOpportunities(session),
    isAdmin ? null : getPartner(session.id),
    isAdmin ? adminStats() : null,
  ]);
  const sp = await searchParams;
  const notice = NOTICES[sp?.notice];

  return (
    <div className="container section">
      <div className="section-head">
        <h1>{isAdmin ? 'Admin dashboard' : partner?.org_name || 'Partner dashboard'}</h1>
        <Link href="/manage/new" className="btn">+ Add opportunity</Link>
      </div>

      {notice && <p className="success">{notice}</p>}
      {!isAdmin && partner && !partner.verified && (
        <p className="note">Your partner account is awaiting verification. Until then, new opportunities are reviewed by the REFOPPS team before they go live.</p>
      )}
      {isAdmin && stats && (
        <div className="stats">
          <div><strong>{stats.published}</strong><span>Live opportunities</span></div>
          <div><strong>{stats.pending}</strong><span>Awaiting approval</span></div>
          <div><strong>{stats.applications}</strong><span>Applications</span></div>
          <div><strong>{stats.seekers}</strong><span>Applicants</span></div>
          <div><strong>{stats.partners}</strong><span>Partners</span></div>
        </div>
      )}

      {rows.length === 0 ? (
        <p className="note">Nothing here yet. Click “Add opportunity” to post your first one.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Opportunity</th><th>Type</th><th>Status</th><th>Applicants</th><th>Deadline</th><th></th></tr></thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/opportunities/${o.id}`}>{o.title}</Link><br />
                    <small>{o.organization}{isAdmin && o.partner_id ? ' · partner post' : ''}</small>
                  </td>
                  <td>{typeInfo(o.type).single}</td>
                  <td><span className={`status status-${o.status}`}>{o.status}</span></td>
                  <td>{o.applicants}</td>
                  <td>{o.deadline || '—'}</td>
                  <td><ManageActions id={o.id} status={o.status} role={session.role} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
