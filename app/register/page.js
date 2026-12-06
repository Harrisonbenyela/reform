import AuthForm from '@/components/AuthForm';
export const metadata = { title: 'Create account' };
export default function Register() {
  return <div className="container narrow section"><AuthForm mode="register" /></div>;
}
