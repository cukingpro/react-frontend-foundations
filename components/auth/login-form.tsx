'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginSchema, type LoginInput } from '@/lib/auth/schema';
import type { DemoAccount } from '@/lib/auth/types';
import { roleLabel } from '@/lib/auth/permissions';
import { loginAction } from '@/lib/actions/auth';

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: 'admin',
    label: 'Administrator · full access',
    email: 'admin@sqdemo.dev',
    password: 'admin123',
  },
  {
    role: 'operations',
    label: 'Operations · create, edit, status, export',
    email: 'ops@sqdemo.dev',
    password: 'ops123',
  },
  {
    role: 'viewer',
    label: 'Viewer · read-only access',
    email: 'viewer@sqdemo.dev',
    password: 'viewer123',
  },
];

export function LoginForm({ next }: { next: string }) {
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submitting = isPending || isSubmitting;

  function onSubmit(values: LoginInput) {
    setFormError(null);
    clearErrors();
    startTransition(async () => {
      const result = await loginAction({
        email: values.email,
        password: values.password,
        next,
      });
      if (result && !result.ok) {
        if (result.fieldErrors?.email) {
          setError('email', { type: 'server', message: result.fieldErrors.email });
        }
        if (result.fieldErrors?.password) {
          setError('password', { type: 'server', message: result.fieldErrors.password });
        }
        if (result.message) setFormError(result.message);
      }
    });
  }

  function fillDemo(account: DemoAccount) {
    setFormError(null);
    clearErrors();
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
  }

  return (
    <div className="space-y-5">
      {formError && (
        <Alert variant="destructive" aria-live="assertive">
          <div>
            <AlertTitle>Sign in failed</AlertTitle>
            <AlertDescription className="mt-1">{formError}</AlertDescription>
          </div>
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4" aria-busy={submitting}>
        <div className="space-y-1.5">
          <Label htmlFor="login-email">Email address</Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@sqdemo.dev"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p id="login-email-error" role="alert" className="text-xs font-medium text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="login-password">Password</Label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
            {...register('password')}
          />
          {errors.password && (
            <p id="login-password-error" role="alert" className="text-xs font-medium text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button type="submit" variant="blue" className="w-full" disabled={submitting} aria-disabled={submitting}>
          {submitting ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <LogIn aria-hidden="true" />
          )}
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="rounded-xl border border-border/80 bg-slate-50/80 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-sia-navy uppercase">
          <ShieldCheck aria-hidden="true" className="size-4 text-sia-blue" />
          Demo accounts
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Select a role to fill the credentials, then press Sign in.
        </p>
        <div className="mt-3 grid gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.role}
              type="button"
              onClick={() => fillDemo(account)}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-white px-3 py-2 text-left transition-colors hover:border-sia-blue/50 hover:bg-sia-blue-soft/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-sia-navy">
                  {account.label}
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {account.email} · {account.password}
                </span>
              </span>
              <Badge variant={account.role === 'admin' ? 'default' : account.role === 'operations' ? 'info' : 'secondary'}>
                {roleLabel(account.role)}
              </Badge>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
