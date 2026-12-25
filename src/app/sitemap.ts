import { MetadataRoute } from 'next';
import { LOCAL_LANDING_PAGE_LIST } from '@/lib/local-landing-pages';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://budsatwork.com';

  const staticPages = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { path: '/services', priority: 0.9, changeFrequency: 'weekly' as const },
    { path: '/pricing', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/get-involved', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/contact', priority: 0.5, changeFrequency: 'yearly' as const },
    { path: '/faq', priority: 0.5, changeFrequency: 'monthly' as const },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/site-map', priority: 0.4, changeFrequency: 'monthly' as const },
  ];

  const serviceSlugs = ['windows', 'cleaning', 'yard', 'dump', 'auto', 'laundry_sneakers'];

  return [
    ...staticPages.map((page) => ({
      url: `${baseUrl}${page.path}`,
      lastModified: new Date(),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
    ...serviceSlugs.map((slug) => ({
      url: `${baseUrl}/services/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    // These Logan URLs 301 to the canonical service pages. Keep the routes, omit the duplicates.
    ...LOCAL_LANDING_PAGE_LIST.filter((page) => ![
      'window-cleaning-logan',
      'cleaning-logan',
      'yard-care-logan',
      'car-detailing-logan',
    ].includes(page.slug)).map((page) => ({
      url: `${baseUrl}/services/${page.slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}
