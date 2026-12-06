import type { MetadataRoute } from 'next';
import { getProjects, getCommissions } from '@/lib/blob-data';
import { LOCALES, localeUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

// One entry per page per language, each listing its other-language twin.
function entry(path: string, priority: number): MetadataRoute.Sitemap {
  const languages = { he: localeUrl('he', path), en: localeUrl('en', path) };
  return LOCALES.map((locale) => ({
    url: localeUrl(locale, path),
    changeFrequency: 'monthly' as const,
    priority,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, commissions] = await Promise.all([getProjects(), getCommissions()]);
  return [
    ...entry('/portfolio', 1),
    ...entry('/about', 0.8),
    ...entry('/illustration', 0.7),
    ...entry('/contact', 0.5),
    ...projects
      .filter((p) => p.isPublished !== false)
      .flatMap((p) => entry(`/portfolio/${p.slug}`, p.caseStudy ? 0.8 : 0.6)),
    ...commissions
      .filter((c) => c.isPublished === true)
      .flatMap((c) => entry(`/portfolio/commissions/${c.slug}`, 0.4)),
  ];
}
