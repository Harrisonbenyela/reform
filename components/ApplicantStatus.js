'use client';
import { useState } from 'react';
import { APP_STATUSES } from '@/lib/constants';

export default function ApplicantStatus({ id, status }) {
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);
  async function change(e) {
    const next = e.target.value;
    setValue(next);
    setSaving(true);
    await fetch(`/api/applications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: next }),
    });
    setSaving(false);
  }
  return (
    <select value={value} onChange={change} disabled={saving} className={`status status-${value}`}>
      {APP_STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
    </select>
  );
}
