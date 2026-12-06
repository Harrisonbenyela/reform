import { requireRole } from '@/lib/auth';
import { getPartner } from '@/lib/data';
import OpportunityForm from '@/components/OpportunityForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Add opportunity' };

export default async function NewOpportunity() {
  const session = await requireRole(['admin', 'partner'], '/manage/new');
  const partner = session.role === 'partner' ? await getPartner(session.id) : null;
  return (
    <div className="container narrow section">
      <h1>Add an opportunity</h1>
      <OpportunityForm isAdmin={session.role === 'admin'} defaultOrg={partner?.org_name || ''} />
    </div>
  );
}
