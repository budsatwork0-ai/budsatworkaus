import { MetadataRoute } from 'next';

const DISALLOW = [
  '/dashboard',
  '/crew',
  '/portal',
  '/api/',
  '/account',
  '/cart',
  '/street',
  '/yard-debug',
  '/pay',
];

const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'anthropic-ai',
  'PerplexityBot',
  'Google-Extended',
  'Googlebot',
  'Bingbot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: DISALLOW,
      },
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: DISALLOW,
      })),
    ],
    sitemap: 'https://budsatwork.com/sitemap.xml',
    host: 'https://budsatwork.com',
  };
}
