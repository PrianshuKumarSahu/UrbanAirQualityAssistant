import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';

export const viewport: Viewport = {
  themeColor: '#020617',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'BreatheSafe | Urban Air Quality Assistant',
  description:
    'AI-powered air quality intelligence helping families navigate winter smog with real-time monitoring, personalized health advice, and sustainable daily routines.',
  keywords: [
    'air quality',
    'AQI',
    'smog',
    'pollution',
    'health',
    'AI assistant',
    'indoor air',
    'urban air quality',
  ],
  authors: [{ name: 'BreatheSafe' }],
  openGraph: {
    title: 'BreatheSafe | Urban Air Quality Assistant',
    description:
      'AI-powered air quality intelligence helping families navigate winter smog.',
    type: 'website',
  },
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body animated-gradient-bg min-h-screen">
        {/* Skip to content link for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-brand-500 focus:text-white focus:rounded-lg"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}
