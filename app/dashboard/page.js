import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { myApplications } from '@/lib/data';
import { typeInfo } from '@/lib/constants';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My applications' };

export default async function Dashboard() {
  const session = await requireRole(['seeker'], '/dashboard');
  const apps = await myApplications(session.id);
  return (
    <div className="container section">
      <h1>My applications</h1>
      {apps.length === 0 ? (
        <p className="note">You have not applied to anything yet. <Link href="/opportunities">Browse opportunities</Link></p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Opportunity</th><th>Type</th><th>Applied</th><th>Status</th></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a.id}>
                  <td><Link href={`/opportunities/${a.opportunity_id}`}>{a.title}</Link><br /><small>{a.organization}</small></td>
                  <td>{typeInfo(a.type).single}</td>
                  <td>{a.applied}</td>
                  <td><span className={`status status-${a.status}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
