'use client';

import { useFormStatus } from 'react-dom';
import { LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

function LogoutSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" size="sm" disabled={pending} aria-disabled={pending}>
      {pending ? (
        <Loader2 aria-hidden="true" className="animate-spin" />
      ) : (
        <LogOut aria-hidden="true" />
      )}
      {pending ? 'Signing out…' : 'Sign out'}
    </Button>
  );
}

export function LogoutButton({ action }: { action: () => Promise<void> }) {
  return (
    <form action={action}>
      <LogoutSubmitButton />
    </form>
  );
}
