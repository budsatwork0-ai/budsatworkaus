import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Clear View Launch Package: $180 for 12 windows in Logan and South Brisbane. Other home services are quoted before work begins.',
  openGraph: {
    title: 'Pricing | Buds At Work',
    description: 'The Clear View window package is $180. Other services show a starting price, with the final quote confirmed before work begins.',
  },
  alternates: { canonical: 'https://budsatwork.com/pricing' },
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
