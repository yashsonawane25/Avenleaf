import type { Metadata, Viewport } from 'next';
import { Inter, Inter_Tight, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { MotionProvider } from '@/components/providers/MotionProvider';
import { QueryProvider } from '@/components/providers/QueryProvider';
import './globals.css';

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-inter-tight',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const siteUrl = process.env['NEXT_PUBLIC_SITE_URL'] ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'AVENLEAF — Knowledge Without Limits.',
    template: '%s | AVENLEAF',
  },
  description:
    'Interactive 3D editorial digital bookstore and technical publishing platform. Systems architecture, PostgreSQL internals, application security, and AI orchestration.',
  applicationName: 'AVENLEAF',
  authors: [{ name: 'AVENLEAF Editorial Press' }],
  openGraph: {
    type: 'website',
    siteName: 'AVENLEAF',
    title: 'AVENLEAF — Knowledge Without Limits.',
    description: 'Interactive 3D editorial digital bookstore and educational publishing platform.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AVENLEAF — Knowledge Without Limits.',
    description:
      'Curated technical monographs, learning roadmaps, and distraction-free digital reading.',
  },
};

export const viewport: Viewport = {
  themeColor: '#F4F1EA',
  colorScheme: 'light',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${interTight.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-paper text-ink antialiased selection:bg-sage selection:text-forest">
        <QueryProvider>
          <MotionProvider>{children}</MotionProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
