import { roleLabel } from '@/lib/auth/permissions';
import type { SessionUser } from '@/lib/auth/token';
import { logoutAction } from '@/lib/actions/auth';
import { Badge } from '@/components/ui/badge';
import { Brand } from './brand';
import { MainNav } from './main-nav';
import { LogoutButton } from './logout-button';

export function AppHeader({ user }: { user: SessionUser }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 shadow-xs backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Brand />
        <MainNav role={user.role} />
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-sia-navy">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
          <Badge variant="secondary" className="hidden md:inline-flex">
            {roleLabel(user.role)}
          </Badge>
          <LogoutButton action={logoutAction} />
        </div>
      </div>
    </header>
  );
}
