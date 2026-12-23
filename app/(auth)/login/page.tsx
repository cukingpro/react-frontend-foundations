import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/auth/login-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { sanitizeNextPath } from '@/lib/auth/redirect';
import { getSession } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to the Singapore Airlines Flight Status operations console.',
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getSession();
  if (session) redirect('/flights');
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = sanitizeNextPath(rawNext);

  return (
    <section className="w-full max-w-md" aria-labelledby="login-heading">
      <Card className="shadow-xl shadow-sia-navy/5">
        <CardHeader className="space-y-1.5">
          <p className="text-xs font-bold tracking-[0.16em] text-sia-blue uppercase">Operations console</p>
          <CardTitle id="login-heading" className="text-2xl">Sign in to Flight Status</CardTitle>
          <CardDescription>
            Choose a demo role or enter your account credentials to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm next={next} />
        </CardContent>
      </Card>
    </section>
  );
}
