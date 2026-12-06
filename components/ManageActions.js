'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ManageActions({ id, status, role }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setStatus(next) {
    setBusy(true);
    await fetch(`/api/opportunities/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ statusOnly: true, status: next }),
    });
    setBusy(false);
    router.refresh();
  }
  async function remove() {
    if (!confirm('Delete this opportunity and all its applications? This cannot be undone.')) return;
    setBusy(true);
    await fetch(`/api/opportunities/${id}`, { method: 'DELETE' });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="actions">
      <Link href={`/manage/${id}`} className="btn btn-sm btn-ghost">Edit / applicants</Link>
      {role === 'admin' && status === 'pending' && (
        <>
          <button className="btn btn-sm" disabled={busy} onClick={() => setStatus('published')}>Approve</button>
          <button className="btn btn-sm btn-danger" disabled={busy} onClick={() => setStatus('rejected')}>Reject</button>
        </>
      )}
      {(status === 'published' || (role === 'partner' && status === 'pending')) && (
        <button className="btn btn-sm btn-ghost" disabled={busy} onClick={() => setStatus('closed')}>Close</button>
      )}
      {(status === 'closed' || (role === 'admin' && status === 'rejected')) && (
        <button className="btn btn-sm btn-ghost" disabled={busy} onClick={() => setStatus('published')}>Re-open</button>
      )}
      <button className="btn btn-sm btn-danger" disabled={busy} onClick={remove}>Delete</button>
    </div>
  );
}
