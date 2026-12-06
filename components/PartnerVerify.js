'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PartnerVerify({ userId, verified }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function toggle() {
    setBusy(true);
    await fetch(`/api/admin/partners/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verified: !verified }),
    });
    setBusy(false);
    router.refresh();
  }
  return (
    <button className={`btn btn-sm ${verified ? 'btn-ghost' : ''}`} disabled={busy} onClick={toggle}>
      {verified ? 'Remove verification' : 'Verify partner'}
    </button>
  );
}
