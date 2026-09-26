import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';
import { DynamicBackground } from '@/components/layout/dynamic-background';
import Script from 'next/script';
import { OneSignalInit } from '@/components/OneSignalInit';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });

export const metadata: Metadata = {
  title: 'SkillEra - Compete. Win. Rise.',
  description: 'India\'s Next Generation Gaming Tournament Platform. Download the SkillEra App today!',
};

// Prevent Android keyboard from resizing the layout viewport (kills background jitter)
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-visual',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-body antialiased`}>
        <OneSignalInit />
        <FirebaseClientProvider>
          <DynamicBackground />
          <div className="relative z-10">
            {children}
          </div>
          <Toaster />
        </FirebaseClientProvider>
        {/* Cashfree SDK v3 (Unified) - Optimized to load after interaction to prevent render blocking */}
        <Script 
          src="https://sdk.cashfree.com/js/v3/cashfree.js" 
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
