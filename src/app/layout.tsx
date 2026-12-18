// src/app/layout.tsx
import "./globals.css";
import { SkipLinks } from "@/components/SkipLinks";
import { ShakeFeedback } from "@/components/ShakeFeedback";
import VisitorTracker from "@/app/ui/VisitorTracker";
import { LocalBusinessSchema, WebsiteSchema } from "@/components/StructuredData";
import { ConsentAwareGoogleAnalytics } from "@/components/ConsentAwareGoogleAnalytics";
import { MetaPixel } from "@/components/MetaPixel";
import { AnalyticsProviders } from "@/components/analytics/AnalyticsProviders";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import {
  REFRESH_HOME_KEYWORDS,
  REFRESH_META_DESCRIPTION,
  REFRESH_ROOT_OG,
  REFRESH_ROOT_TWITTER,
  SERVICES_REFRESH,
} from "@/app/ui/home/services-refresh-copy";

// Modern font: Inter site-wide. Set false to go back to the old Arial body font.
const MODERN_FONT = true;
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter", display: "swap" });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://budsatwork.com'),
  title: {
    default: 'Buds At Work | Local Home & Property Services in Logan & South Brisbane',
    template: '%s | Buds At Work',
  },
  description: SERVICES_REFRESH
    ? REFRESH_META_DESCRIPTION
    : 'Quote-first local services in Logan & South Brisbane: home cleaning, window cleaning, yard care, dump runs, car detailing, and NDIS-friendly support.',
  keywords: SERVICES_REFRESH
    ? [...REFRESH_HOME_KEYWORDS]
    : ['home cleaning', 'window cleaning', 'yard care', 'dump runs', 'car detailing', 'Logan', 'South Brisbane', 'NDIS services', 'local services', 'property maintenance'],
  authors: [{ name: 'Buds At Work' }],
  creator: 'Buds At Work',
  publisher: 'Buds At Work',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_AU',
    url: 'https://budsatwork.com',
    siteName: 'Buds At Work',
    title: 'Buds At Work | Local Home & Property Services',
    description: SERVICES_REFRESH
      ? REFRESH_ROOT_OG
      : 'Quote-first local services: home cleaning, window cleaning, yard care, dump runs, car detailing. NDIS-friendly. Logan & South Brisbane.',
    images: [
      {
        url: '/og-image.svg',
        width: 1200,
        height: 630,
        alt: 'Buds At Work - Your local mates for home and property services',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Buds At Work | Local Home & Property Services',
    description: SERVICES_REFRESH
      ? REFRESH_ROOT_TWITTER
      : 'Quote-first local services: cleaning, windows, yard care, dump runs, car detailing. Logan & South Brisbane.',
    images: ['/og-image.svg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add your Google Search Console verification code here when you have it
    // google: 'your-verification-code',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang="en" className={MODERN_FONT ? `${inter.variable} modern-font` : undefined}>
      <head>
        <LocalBusinessSchema />
        <WebsiteSchema />
        {/* Lucky Orange session recording & heatmaps */}
        <script async defer src="https://tools.luckyorange.com/core/lo.js?site-id=a592b727" />
      </head>
      <ConsentAwareGoogleAnalytics gaId={gaId} />
      <body className="min-h-screen flex flex-col bg-white text-slate-900">
        <AnalyticsProviders>
          <SkipLinks />
          <VisitorTracker />
          <MetaPixel />
          <main id="main-content" className="flex-1">{children}</main>
          <ShakeFeedback />
          <Analytics />
        </AnalyticsProviders>
      </body>
    </html>
  );
}
