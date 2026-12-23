'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { can } from '@/lib/auth/permissions';
import type { Role } from '@/lib/auth/permissions';
import { cn } from '@/lib/utils';

export function MainNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const isNewRoute = pathname === '/flights/new';
  const isListRoute = !isNewRoute;

  const linkBase =
    'inline-flex h-9 items-center rounded-full px-3.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

  return (
    <nav aria-label="Primary navigation" className="flex items-center gap-1.5">
      <Link
        href="/flights"
        aria-current={isListRoute ? 'page' : undefined}
        className={cn(
          linkBase,
          isListRoute
            ? 'bg-sia-navy text-white shadow-sm'
            : 'text-sia-navy/75 hover:bg-sia-blue-soft hover:text-sia-navy',
        )}
      >
        Flight status
      </Link>
      {can(role, 'flight:create') && (
        <Link
          href="/flights/new"
          aria-current={isNewRoute ? 'page' : undefined}
          className={cn(
            linkBase,
            isNewRoute
              ? 'bg-sia-navy text-white shadow-sm'
              : 'text-sia-navy/75 hover:bg-sia-blue-soft hover:text-sia-navy',
          )}
        >
          New flight
        </Link>
      )}
    </nav>
  );
}
