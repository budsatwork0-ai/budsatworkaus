import Link from 'next/link';
import { publicTheme } from '@/lib/design-system/themes';
import { RELATED_CORE_SERVICES } from '@/lib/business-facts';

export function RelatedServices({ currentHref }: { currentHref: string }) {
  const links = RELATED_CORE_SERVICES.filter((item) => item.href !== currentHref);
  if (links.length === 0) return null;

  return (
    <nav aria-label="Related services" className="text-center">
      <p className="text-sm" style={{ color: publicTheme.color.muted }}>
        Also available
      </p>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="text-sm font-medium hover:underline"
              style={{ color: publicTheme.color.primary }}
            >
              {item.label}
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/contact"
            className="text-sm font-medium hover:underline"
            style={{ color: publicTheme.color.primary }}
          >
            Contact
          </Link>
        </li>
      </ul>
    </nav>
  );
}
