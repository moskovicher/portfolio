import type { Metadata } from 'next';
import type { Locale } from '@/lib/portfolio/types';

/** Canonical origin of the live site (no trailing slash). */
export const SITE_URL = 'https://www.shachart.com';

export const LOCALES: Locale[] = ['he', 'en'];

export const SITE_NAME: Record<Locale, string> = {
  he: 'שחר מוסקוביץ',
  en: 'Shachar Moskovich',
};

/** Title and description for the home (Work) page, the one Google shows for her name. */
export const HOME_META: Record<Locale, { title: string; description: string }> = {
  he: {
    title: 'שחר מוסקוביץ | מעצבת גרפית, מאיירת וארט דיירקטורית',
    description:
      'תיק העבודות של שחר מוסקוביץ: מיתוג, איור, כריכות ספרים, קונספט ואיור חי באירועים. פעם חקרתי מוחות, היום אני משתמשת בשלי.',
  },
  en: {
    title: 'Shachar Moskovich | Graphic Designer, Illustrator & Art Director',
    description:
      'Portfolio of Shachar Moskovich, an Israeli illustrator and art director: branding, illustration, book covers, concept design and live event illustration.',
  },
};

export const SOCIAL_PROFILES = [
  'https://www.linkedin.com/in/shachar-moskovich-89ba76241/',
  'https://www.instagram.com/shachar_moskovich/',
];

/** Absolute URL of a locale-less path, e.g. localeUrl('he', '/about'). */
export function localeUrl(locale: Locale, path: string): string {
  return `${SITE_URL}/${locale}${path === '/' ? '' : path}`;
}

/**
 * canonical + hreflang for a page that exists at /he{path} and /en{path}.
 * Hebrew is x-default because most visitors searching her name are in Israel.
 */
export function alternatesFor(locale: Locale, path: string): Metadata['alternates'] {
  return {
    canonical: localeUrl(locale, path),
    languages: {
      he: localeUrl('he', path),
      en: localeUrl('en', path),
      'x-default': localeUrl('he', path),
    },
  };
}

/** Shared Open Graph fields so links shared on WhatsApp, LinkedIn etc. show a proper card. */
export function openGraphFor(
  locale: Locale,
  path: string,
  title: string,
  description?: string,
  image?: string,
): Metadata['openGraph'] {
  return {
    type: 'website',
    siteName: SITE_NAME[locale],
    locale: locale === 'he' ? 'he_IL' : 'en_US',
    alternateLocale: locale === 'he' ? 'en_US' : 'he_IL',
    url: localeUrl(locale, path),
    title,
    ...(description ? { description } : {}),
    ...(image ? { images: [{ url: image }] } : {}),
  };
}

/** schema.org Person, so Google ties the site to her name and her social profiles. */
export function personJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE_NAME[locale],
    alternateName: SITE_NAME[locale === 'he' ? 'en' : 'he'],
    url: localeUrl(locale, '/portfolio'),
    jobTitle:
      locale === 'he'
        ? 'מעצבת גרפית, מאיירת וארט דיירקטורית'
        : 'Graphic Designer, Illustrator and Art Director',
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: locale === 'he' ? 'האוניברסיטה העברית בירושלים' : 'The Hebrew University of Jerusalem',
    },
    knowsAbout: ['Graphic design', 'Illustration', 'Branding', 'Art direction', 'Live event illustration'],
    sameAs: SOCIAL_PROFILES,
  };
}
