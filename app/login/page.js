import AuthForm from '@/components/AuthForm';
export const metadata = { title: 'Log in' };
export default function Login({ searchParams }) {
  return <div className="container narrow section"><AuthForm mode="login" next={typeof searchParams?.next === 'string' ? searchParams.next : ''} /></div>;
}
