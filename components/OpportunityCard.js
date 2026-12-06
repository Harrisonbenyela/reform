import Link from 'next/link';
import { typeInfo, modeLabel } from '@/lib/constants';

export default function OpportunityCard({ o }) {
  const t = typeInfo(o.type);
  return (
    <Link href={`/opportunities/${o.id}`} className="card opp-card">
      <div className="card-top">
        <span className={`tag tag-${o.type}`}>{t.icon} {t.single}</span>
        {o.featured && <span className="tag tag-featured">★ Featured</span>}
      </div>
      <h3>{o.title}</h3>
      <p className="org">
        {o.organization}
        {o.partner_verified && <span className="verified" title="Verified partner"> ✔</span>}
      </p>
      <p className="meta">
        {o.location ? <span>📍 {o.location}</span> : null}
        <span>🖥 {modeLabel(o.mode)}</span>
      </p>
      <p className="deadline">{o.deadline ? `Deadline: ${o.deadline}` : 'Open application'}</p>
    </Link>
  );
}
