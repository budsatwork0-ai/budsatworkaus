import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Services',
  description: 'Book the $180 Clear View window package, or quote home cleaning, yard care, dump runs and car detailing in Logan and South Brisbane.',
  openGraph: {
    title: 'Window cleaning and local services | Buds At Work',
    description: 'Clear View Launch Package: 12 windows inside and out for $180 in Logan and South Brisbane. Other services quoted online.',
  },
  keywords: ['window cleaning Logan', 'window cleaning South Brisbane', 'Clear View Launch Package', 'home cleaning Logan', 'yard care', 'dump runs', 'car detailing'],
  alternates: { canonical: 'https://budsatwork.com/services' },
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
