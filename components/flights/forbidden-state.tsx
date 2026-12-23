import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function ForbiddenState({
  title = 'You do not have permission to open this page',
  description = 'Your account role does not allow this action. If you need access, ask an administrator to update your role.',
  backHref = '/flights',
}: {
  title?: string;
  description?: string;
  backHref?: string;
}) {
  return (
    <Card className="mx-auto max-w-xl border-amber-200">
      <CardHeader>
        <div className="flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <ShieldAlert aria-hidden="true" className="size-6" />
        </div>
        <Badge variant="warning" className="mt-2">
          403 · Forbidden
        </Badge>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground" role="alert">
          {description}
        </p>
        <Link href={backHref} className={cn(buttonVariants({ variant: 'blue' }))}>
          Back to flight status
        </Link>
      </CardContent>
    </Card>
  );
}
