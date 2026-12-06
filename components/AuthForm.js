'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function AuthForm({ mode, next }) {
  const isRegister = mode === 'register';
  const [role, setRole] = useState('seeker');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const body = Object.fromEntries(new FormData(e.target).entries());
    if (isRegister) body.role = role;
    try {
      const res = await fetch(isRegister ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Something went wrong.'); setBusy(false); return; }
      const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
      window.location.href = safeNext || (['admin', 'partner'].includes(data.role) ? '/manage' : '/opportunities');
    } catch {
      setError('Network problem. Please try again.');
      setBusy(false);
    }
  }

  return (
    <form className="form card" onSubmit={submit}>
      <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>

      {isRegister && (
        <div className="seg">
          <button type="button" className={role === 'seeker' ? 'on' : ''} onClick={() => setRole('seeker')}>I'm looking for opportunities</button>
          <button type="button" className={role === 'partner' ? 'on' : ''} onClick={() => setRole('partner')}>I'm a partner organisation</button>
        </div>
      )}

      {isRegister && (
        <label>{role === 'partner' ? 'Your name (contact person)' : 'Full name'}
          <input name="name" required autoComplete="name" />
        </label>
      )}
      <label>Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      {isRegister && (
        <label>Phone / WhatsApp <span className="opt">(optional)</span>
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
      )}
      <label>Password
        <input name="password" type="password" required minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? 'new-password' : 'current-password'} />
        {isRegister && <small>At least 8 characters.</small>}
      </label>

      {isRegister && role === 'partner' && (
        <>
          <label>Organisation name
            <input name="orgName" required />
          </label>
          <label>Website <span className="opt">(optional)</span>
            <input name="website" placeholder="www.example.com" />
          </label>
          <label>About your organisation <span className="opt">(optional)</span>
            <textarea name="orgDescription" rows={3} />
          </label>
          <p className="note">New partners are reviewed by the REFOPPS team. Your first opportunities appear on the site once approved.</p>
        </>
      )}

      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
      <p className="alt">
        {isRegister ? <>Already have an account? <Link href="/login">Log in</Link></> : <>New here? <Link href="/register">Create an account</Link></>}
      </p>
    </form>
  );
}
