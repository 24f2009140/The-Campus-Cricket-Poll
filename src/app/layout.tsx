import type { Metadata, Viewport } from 'next';
import {
  Barlow_Condensed,
  Bebas_Neue,
  Inter,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
  display: 'swap',
});

const barlowCondensed = Barlow_Condensed({
  weight: ['500', '600', '700', '800'],
  subsets: ['latin'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'JNTU Manthani Cricket Series Poll',
  description:
    'Hi Mama, CSM nunchi speaking! Cast your vote for the JNTUH College of Engineering, Manthani pre-fest cricket series.',
};

export const viewport: Viewport = {
  themeColor: '#050705',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${barlowCondensed.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-stadium-black text-stadium-chalk font-sans antialiased overflow-x-hidden selection:bg-stadium-neon/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
