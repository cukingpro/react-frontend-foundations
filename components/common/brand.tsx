import Link from 'next/link';
import { Plane } from 'lucide-react';

export function Brand({ subtitle = 'Flight Status' }: { subtitle?: string }) {
  return (
    <Link href="/flights" className="inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring">
      <span className="flex size-9 items-center justify-center rounded-xl bg-sia-navy text-white shadow-sm">
        <Plane aria-hidden="true" className="size-4 -rotate-45" />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-extrabold tracking-[0.12em] text-sia-navy uppercase">
          Singapore Airlines
        </span>
        <span className="block text-[11px] font-medium tracking-[0.2em] text-muted-foreground uppercase">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}
