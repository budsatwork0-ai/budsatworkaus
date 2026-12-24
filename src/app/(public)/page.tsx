import type { Metadata } from 'next';
import HomePage from '@/app/ui/home/HomePage';
import {
  REFRESH_HOME_KEYWORDS,
  REFRESH_HOME_OG,
  REFRESH_VIDEO_DESCRIPTION,
  SERVICES_REFRESH,
} from '@/app/ui/home/services-refresh-copy';

export const metadata: Metadata = {
  // Intentionally no `title` override here — falls back to the root layout's
  // default ("Buds At Work | Local Home & Property Services in Logan & South
  // Brisbane"), which is brand-first and search-intent-aware. The root template
  // would otherwise turn this into the weaker "Home | Buds At Work".
  description: SERVICES_REFRESH
    ? 'Clear View Launch Package: 12 windows inside and out for $180 in Logan and South Brisbane, cleaned by a supervised crew. House cleaning, yard care and car detailing quoted online.'
    : 'Clear View Launch Package: 12 windows inside and out for $180 in Logan and South Brisbane, cleaned by a supervised crew. Home cleaning, yard care, dump runs and car detailing quoted online.',
  keywords: SERVICES_REFRESH
    ? [...REFRESH_HOME_KEYWORDS, 'window cleaning Logan', 'window cleaning South Brisbane', 'Clear View Launch Package']
    : ['window cleaning Logan', 'window cleaning South Brisbane', 'Clear View Launch Package', 'home cleaning Logan', 'Logan', 'South Brisbane'],
  alternates: { canonical: 'https://budsatwork.com' },
  openGraph: {
    title: 'Window cleaning in Logan & South Brisbane | $180 Clear View Package',
    description: '12 windows inside and out, plus tracks, for $180. Screens included. Streak-free or we come back free. Logan and South Brisbane.',
  },
  ...(SERVICES_REFRESH
    ? {
        twitter: {
          description: REFRESH_HOME_OG,
        },
      }
    : {}),
};

export default function Page() {
  const videoSchema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'Buds At Work — Good people doing honest work',
    description: SERVICES_REFRESH
      ? REFRESH_VIDEO_DESCRIPTION
      : 'Buds At Work is a local crew in Logan & South Brisbane handling home cleaning, window cleaning, yard care, dump runs, and car detailing.',
    thumbnailUrl: 'https://budsatwork.com/images/hero-thumbnail.jpg',
    uploadDate: '2024-01-01T00:00:00+10:00',
    contentUrl: 'https://budsatwork.com/videos/hero.mp4',
    publisher: {
      '@type': 'Organization',
      name: 'Buds At Work',
      url: 'https://budsatwork.com',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
      />
      <HomePage />
    </>
  );
}
