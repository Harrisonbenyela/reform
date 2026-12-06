'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ApplyForm({ opportunityId }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const body = Object.fromEntries(new FormData(e.target).entries());
    body.opportunityId = opportunityId;
    const res = await fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || 'Something went wrong.'); setBusy(false); return; }
    router.refresh();
  }

  return (
    <form className="form" onSubmit={submit}>
      <h3>Apply now</h3>
      <label>Tell them about yourself
        <textarea name="coverNote" rows={5} required placeholder="Who you are, your level / background, and why you are applying." />
      </label>
      <label>Phone / WhatsApp <span className="opt">(optional)</span>
        <input name="phone" type="tel" />
      </label>
      <label>Link to your CV or portfolio <span className="opt">(optional)</span>
        <input name="cvUrl" placeholder="Google Drive / LinkedIn / website link" />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Submit application'}</button>
    </form>
  );
}
