import Link from 'next/link';
import { listOpportunities } from '@/lib/data';
import { TYPES, MODES } from '@/lib/constants';
import OpportunityCard from '@/components/OpportunityCard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Opportunities' };

export default async function Opportunities({ searchParams }) {
  const sp = (await searchParams) || {};
  const type = typeof sp.type === 'string' ? sp.type : '';
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const location = typeof sp.location === 'string' ? sp.location.trim() : '';
  const mode = typeof sp.mode === 'string' ? sp.mode : '';
  const page = Math.max(1, parseInt(sp.page, 10) || 1);

  let result = { rows: [], total: 0, pages: 1 }, dbError = false;
  try {
    result = await listOpportunities({ type, q, location, mode, page });
  } catch (e) {
    console.error(e);
    dbError = true;
  }

  const link = (over) => {
    const p = new URLSearchParams();
    const merged = { type, q, location, mode, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return `/opportunities${s ? `?${s}` : ''}`;
  };

  return (
    <div className="container section">
      <h1>Opportunities</h1>

      <div className="tabs">
        <Link href={link({ type: '', page: '' })} className={!type ? 'on' : ''}>All</Link>
        {TYPES.map((t) => (
          <Link key={t.value} href={link({ type: t.value, page: '' })} className={type === t.value ? 'on' : ''}>{t.icon} {t.label}</Link>
        ))}
      </div>

      <form className="filters" action="/opportunities">
        {type && <input type="hidden" name="type" value={type} />}
        <input name="q" defaultValue={q} placeholder="Keyword" />
        <input name="location" defaultValue={location} placeholder="Location" />
        <select name="mode" defaultValue={mode}>
          <option value="">Any mode</option>
          {MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <button className="btn">Filter</button>
      </form>

      {dbError ? (
        <p className="note">Could not load opportunities right now. Please try again shortly.</p>
      ) : result.rows.length === 0 ? (
        <p className="note">No opportunities match your search yet.</p>
      ) : (
        <>
          <p className="count">{result.total} {result.total === 1 ? 'opportunity' : 'opportunities'} found</p>
          <div className="grid">{result.rows.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
          {result.pages > 1 && (
            <div className="pager">
              {page > 1 && <Link href={link({ page: String(page - 1) })}>← Previous</Link>}
              <span>Page {page} of {result.pages}</span>
              {page < result.pages && <Link href={link({ page: String(page + 1) })}>Next →</Link>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
