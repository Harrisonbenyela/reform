'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TYPES, MODES } from '@/lib/constants';

export default function OpportunityForm({ initial = {}, id = null, isAdmin = false, defaultOrg = '' }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());
    body.featured = fd.get('featured') === 'on';
    const res = await fetch(id ? `/api/opportunities/${id}` : '/api/opportunities', {
      method: id ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || 'Something went wrong.'); setBusy(false); return; }
    router.push(`/manage?notice=${data.status || 'saved'}`);
    router.refresh();
  }

  return (
    <form className="form card" onSubmit={submit}>
      <label>Type
        <select name="type" defaultValue={initial.type || 'scholarship'} required>
          {TYPES.map((t) => <option key={t.value} value={t.value}>{t.single}</option>)}
        </select>
      </label>
      <label>Title
        <input name="title" defaultValue={initial.title || ''} required maxLength={200} />
      </label>
      <label>Organisation / provider
        <input name="organization" defaultValue={initial.organization || defaultOrg} required maxLength={200} />
      </label>
      <div className="row">
        <label>Location
          <input name="location" defaultValue={initial.location || ''} placeholder="e.g. Bamenda, Cameroon or Worldwide" />
        </label>
        <label>Mode
          <select name="mode" defaultValue={initial.mode || 'onsite'}>
            {MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </label>
        <label>Deadline <span className="opt">(optional)</span>
          <input name="deadline" type="date" defaultValue={initial.deadline || ''} />
        </label>
      </div>
      <label>Description
        <textarea name="description" rows={7} defaultValue={initial.description || ''} required />
      </label>
      <label>Requirements / eligibility <span className="opt">(optional)</span>
        <textarea name="requirements" rows={4} defaultValue={initial.requirements || ''} />
      </label>
      <label>Benefits (funding, salary, certificate…) <span className="opt">(optional)</span>
        <input name="benefits" defaultValue={initial.benefits || ''} />
      </label>
      <label>External apply link <span className="opt">(optional)</span>
        <input name="applyUrl" defaultValue={initial.apply_url || ''} placeholder="Leave empty to receive applications here on REFOPPS" />
      </label>
      {isAdmin && (
        <label className="check"><input type="checkbox" name="featured" defaultChecked={!!initial.featured} /> Feature this opportunity on the home page</label>
      )}
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Publish opportunity'}</button>
    </form>
  );
}
