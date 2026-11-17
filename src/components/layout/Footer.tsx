import Link from 'next/link';
import type { Locale } from '@/lib/portfolio/types';

const INSTAGRAM_URL = 'https://www.instagram.com/shachar_moskovich/';
const LINKEDIN_URL = 'https://www.linkedin.com/in/shachar-moskovich-89ba76241/';

const NAME: Record<Locale, string> = { en: 'Shachar Moskovich', he: 'שחר מוסקוביץ' };
const ROLE: Record<Locale, string> = {
  en: 'Art direction · Brand design · Illustration',
  he: 'ארט דיירקשן · עיצוב מיתוג · איור',
};

export function Footer({ locale }: { locale: Locale }) {
  const isRtl = locale === 'he';
  const font = isRtl ? 'font-display-he' : 'font-display';
  const year = new Date().getFullYear();

  return (
    <footer className="bg-canvas text-ink border-t border-border" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="max-w-site mx-auto px-5 md:px-10 py-10 md:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <Link href={`/${locale}`} className={`${font} text-2xl leading-none`}>
            {NAME[locale]}
          </Link>
          <p className="mt-2 text-sm text-ink-secondary">{ROLE[locale]}</p>
        </div>
        <div className="flex items-center gap-6 text-sm text-ink-secondary">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
            Instagram
          </a>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
            LinkedIn
          </a>
          <span>© {year}</span>
        </div>
      </div>
    </footer>
  );
}
