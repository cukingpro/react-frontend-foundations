import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const font = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Flight Status · Singapore Airlines',
    template: '%s · Singapore Airlines Flight Status',
  },
  description:
    'Operations console to track real-time Singapore Airlines flight status, manage schedules, and update operational records.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${font.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
