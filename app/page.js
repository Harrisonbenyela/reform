import Link from 'next/link';
import { listOpportunities, typeCounts } from '@/lib/data';
import { TYPES, TAGLINE } from '@/lib/constants';
import OpportunityCard from '@/components/OpportunityCard';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let latest = [], counts = {}, dbError = false;
  try {
    [{ rows: latest }, counts] = await Promise.all([listOpportunities({ perPage: 6 }), typeCounts()]);
  } catch (e) {
    console.error(e);
    dbError = true;
  }
  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">REFORM OPPORTUNITIES</p>
          <h1>REFOPPS</h1>
          <p className="lead">{TAGLINE}</p>
          <form action="/opportunities" className="search">
            <input name="q" placeholder="Search scholarships, jobs, internships, boot camps…" />
            <button className="btn btn-gold">Search</button>
          </form>
        </div>
      </section>

      <section className="container section">
        <h2>Browse by category</h2>
        <div className="grid cats">
          {TYPES.map((t) => (
            <Link key={t.value} href={`/opportunities?type=${t.value}`} className="card cat">
              <span className="cat-icon">{t.icon}</span>
              <h3>{t.label}</h3>
              <p>{counts[t.value] || 0} open</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Latest opportunities</h2>
          <Link href="/opportunities">View all →</Link>
        </div>
        {dbError ? (
          <p className="note">The database is not connected yet. Add your Neon <code>DATABASE_URL</code> and run <code>npm run db:setup</code>.</p>
        ) : latest.length === 0 ? (
          <p className="note">No opportunities have been posted yet. Check back soon!</p>
        ) : (
          <div className="grid">{latest.map((o) => <OpportunityCard key={o.id} o={o} />)}</div>
        )}
      </section>

      <section className="cta">
        <div className="container">
          <h2>Are you an organisation with opportunities to share?</h2>
          <p>Create a partner account, post your scholarships, boot camps, internships and jobs, and reach students and job seekers directly.</p>
          <Link href="/register" className="btn btn-gold">Become a partner</Link>
        </div>
      </section>
    </>
  );
}
