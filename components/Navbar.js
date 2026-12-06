import Link from 'next/link';
import { getSession } from '@/lib/auth';
import LogoutButton from './LogoutButton';

export default async function Navbar() {
  const session = await getSession();
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href="/" className="brand">
          <img src="/logo.png" alt="Reform IT" height="38" />
          <span><strong>REFOPPS</strong><small>by Reform IT</small></span>
        </Link>
        <nav className="nav-links">
          <Link href="/opportunities">Opportunities</Link>
          {session?.role === 'seeker' && <Link href="/dashboard">My applications</Link>}
          {session?.role === 'partner' && <Link href="/manage">Partner dashboard</Link>}
          {session?.role === 'admin' && <Link href="/manage">Admin</Link>}
          {session?.role === 'admin' && <Link href="/admin/users">Users</Link>}
          {session ? (
            <>
              <span className="who">Hi, {session.name.split(' ')[0]}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link href="/register" className="btn btn-sm">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
