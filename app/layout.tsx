import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AOP Builder: Annual Operating Plan FY 2026-27',
  description:
    'Build an Annual Operating Plan for FY 2026-27 in ₹ Crore, section for section with the AOP template, with a consultant\'s consistency review.',
  referrer: 'no-referrer',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased"><nav aria-label="Planning tools" className="flex flex-wrap items-center justify-center gap-4 border-b border-slate-200 bg-white p-3 text-sm font-medium print:hidden"><a href="/">Annual plan</a><a href="/studio.html">Founder workspace</a><a href="/studio.html#diligence">Financial due diligence</a>{process.env.AOP_DATABASE_URL && process.env.AOP_SECRET_KEY && <a href="/team">Company workspaces</a>}</nav>{children}</body>
    </html>
  );
}
