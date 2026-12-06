import { requireRole } from '@/lib/auth';
import { listUsers } from '@/lib/data';
import PartnerVerify from '@/components/PartnerVerify';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Users' };

export default async function Users() {
  await requireRole(['admin'], '/admin/users');
  const users = await listUsers();
  return (
    <div className="container section">
      <h1>Users &amp; partners</h1>
      <p className="note">Verified partners publish opportunities straight to the site. Unverified partners need your approval for each post.</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Details</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td><span className="tag">{u.role}</span></td>
                <td>{u.joined}</td>
                <td>
                  {u.role === 'partner' && (
                    <>
                      <strong>{u.org_name}</strong> {u.verified && <span className="verified">✔ verified</span>}<br />
                      {u.website && <small>{u.website}</small>}<br />
                      <PartnerVerify userId={u.id} verified={u.verified} />
                    </>
                  )}
                  {u.role === 'seeker' && <small>{u.applications} application(s)</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
