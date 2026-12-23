import type { ReactNode } from 'react';
import { AppFooter } from '@/components/common/app-footer';
import { AppHeader } from '@/components/common/app-header';
import { ToastProvider } from '@/components/providers/toast-provider';
import { requireSession } from '@/lib/auth/session';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireSession('/flights');
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-sia-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <AppHeader user={session} />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
      <AppFooter />
      <ToastProvider />
    </div>
  );
}
