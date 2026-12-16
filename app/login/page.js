import AuthForm from '@/components/AuthForm';
export const metadata = { title: 'Log in' };
export default async function Login({ searchParams }) {
  const sp = await searchParams;
  return <div className="container narrow section"><AuthForm mode="login" next={typeof sp?.next === 'string' ? sp.next : ''} /></div>;
}
