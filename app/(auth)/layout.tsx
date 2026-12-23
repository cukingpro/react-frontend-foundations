import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Plane, ShieldCheck, Wifi } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-sia-navy focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <section className="relative flex flex-col justify-between gap-8 overflow-hidden bg-sia-deep px-6 py-8 text-white sm:px-10 lg:px-14">
        <Link href="/login" className="inline-flex w-fit items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-white">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white text-sia-navy">
            <Plane aria-hidden="true" className="size-4 -rotate-45" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-extrabold tracking-[0.12em] uppercase">Singapore Airlines</span>
            <span className="block text-[11px] font-medium tracking-[0.2em] text-white/60 uppercase">Flight Status</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-xl py-4">
          <Badge className="border-white/20 bg-white/10 text-white">Next.js App Router practical assignment</Badge>
          <h1 className="mt-5 text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
            Track real-time flight information with confidence.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-blue-100">
            Manage Singapore Airlines flight status records with role-based access, live status
            refresh, route search, operational workflows, and CSV export.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {[
              { icon: Wifi, title: 'Live updates', text: '15-second status polling' },
              { icon: ShieldCheck, title: 'Role-based', text: 'Admin · Ops · Viewer' },
              { icon: Plane, title: 'URL state', text: 'Shareable filtered views' },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-white/15 bg-white/5 p-3">
                <item.icon aria-hidden="true" className="size-4 text-blue-200" />
                <p className="mt-2 text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-blue-100/80">{item.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-2xl">
            <Image
              src="/images/hero-flight.svg"
              alt="Illustration of a Singapore Airlines aircraft flying along a dotted route across a globe"
              width={720}
              height={414}
              priority
              className="h-auto w-full"
            />
          </div>
        </div>

        <p className="text-xs text-white/55">
          Demo application · Mock API data resets when the server restarts.
        </p>
      </section>
      <main id="main" tabIndex={-1} className="flex items-center justify-center px-4 py-10 sm:px-8">
        {children}
      </main>
    </div>
  );
}
