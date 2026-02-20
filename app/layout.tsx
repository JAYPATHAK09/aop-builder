import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AOP Builder — Annual Operating Plan Generator',
  description:
    'Generate a complete, board-ready Annual Operating Plan tailored to your business in seconds.',
  keywords: ['AOP', 'Annual Operating Plan', 'strategy', 'finance', 'business planning'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-slate-100 text-slate-900 font-sans antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
