import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="container narrow section" style={{ textAlign: 'center' }}>
      <h1>Page not found</h1>
      <p>We could not find what you were looking for.</p>
      <Link className="btn" href="/opportunities">Browse opportunities</Link>
    </div>
  );
}
