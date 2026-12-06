import { Navbar } from '@/components/layout/Navbar';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/lib/portfolio/types';
import { getShopProducts } from '@/lib/blob-data';
import type { Metadata } from 'next';
import { HOME_META, SITE_NAME, personJsonLd } from '@/lib/seo';

// Every page title ends with her name ("איור | שחר מוסקוביץ"), so Google links each page to it.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'he' ? 'he' : 'en';
  return {
    title: { template: `%s | ${SITE_NAME[locale]}`, default: HOME_META[locale].title },
    description: HOME_META[locale].description,
    applicationName: SITE_NAME[locale],
    authors: [{ name: SITE_NAME[locale] }],
    creator: SITE_NAME[locale],
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Only surface the Shop when there's at least one published product.
  const products = await getShopProducts();
  const showShop = products.some((p) => p.isPublished === true);

  return (
    <>
      {locale === 'he' && (
        // The root layout can't see the URL, so Hebrew pages set their language here.
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.lang='he'" }} />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd(locale as Locale)).replace(/</g, '\\u003c'),
        }}
      />
      <Navbar locale={locale as Locale} showShop={showShop} />
      {children}
    </>
  );
}