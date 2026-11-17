'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/portfolio/types';

interface NavbarProps {
  locale: Locale;
  /** When false, the Shop link is hidden (no published products). Defaults to shown. */
  showShop?: boolean;
}

const INSTAGRAM_URL = 'https://www.instagram.com/shachar_moskovich/';
const LINKEDIN_URL = 'https://www.linkedin.com/in/shachar-moskovich-89ba76241/';

const SITE_NAME: Record<Locale, string> = {
  en: 'Shachar Moskovich',
  he: 'שחר מוסקוביץ',
};
const CTA_LABEL: Record<Locale, string> = {
  en: "Let's talk",
  he: 'בואו נדבר',
};

function InstagramIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function Navbar({ locale, showShop = true }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const isRtl = locale === 'he';
  const displayFont = isRtl ? 'font-display-he' : 'font-display';

  // Gallery now lives inside Work; Shop only appears when it has products.
  const navItems = [
    { label: { en: 'Work', he: 'עבודות' }, href: '/portfolio' },
    { label: { en: 'Illustration', he: 'איור' }, href: '/illustration' },
    ...(showShop ? [{ label: { en: 'Shop', he: 'חנות' }, href: '/shop' }] : []),
    { label: { en: 'About', he: 'אודות' }, href: '/about' },
  ];

  const isActive = (href: string) => pathname.includes(href);
  const otherLocaleHref = `/${locale === 'en' ? 'he' : 'en'}${pathname.replace(/^\/(en|he)/, '')}`;
  const contactHref = `/${locale}/contact`;

  // Full-screen menu: lock page scroll while open, close on Escape.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  return (
    <nav
      className="bg-canvas border-b border-border sticky top-0 z-40"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="px-5 md:px-10">
        <div className="flex items-center justify-between h-16 md:h-20 gap-6">
          {/* LOGO + NAME (start corner) */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-3 shrink-0"
            aria-label={SITE_NAME[locale]}
            onClick={() => setIsOpen(false)}
          >
            <img
              src="/logo.png"
              alt=""
              className="h-9 w-9 md:h-11 md:w-11 object-contain"
            />
            <span className={`${displayFont} text-xl md:text-2xl leading-none text-ink whitespace-nowrap`}>
              {SITE_NAME[locale]}
            </span>
          </Link>

          {/* Desktop Nav - Centered */}
          <div className="hidden md:flex gap-10 lg:gap-12 items-center">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={`/${locale}${item.href}`}
                className={`text-lg transition-colors ${displayFont} ${
                  isActive(item.href)
                    ? 'text-accent font-medium underline decoration-2 underline-offset-8'
                    : 'text-ink-secondary hover:text-accent'
                }`}
              >
                {item.label[locale]}
              </Link>
            ))}
            {/* Language Toggle */}
            <Link
              href={otherLocaleHref}
              className={`text-lg tracking-[0.1em] uppercase text-ink-secondary hover:text-accent transition-colors border-l border-border pl-10 lg:pl-12 ${locale === 'en' ? 'font-display-he' : 'font-display'}`}
            >
              {locale === 'en' ? 'עברית' : 'English'}
            </Link>
          </div>

          {/* SOCIAL + CTA (end corner) - desktop */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex items-center justify-center text-ink-secondary hover:text-accent transition-colors"
            >
              <InstagramIcon />
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex items-center justify-center text-ink-secondary hover:text-accent transition-colors"
            >
              <LinkedInIcon />
            </a>
            <Link
              href={contactHref}
              className={`${displayFont} text-lg leading-none rounded-full bg-accent text-white px-6 py-3 hover:bg-ink transition-colors`}
            >
              {CTA_LABEL[locale]}
            </Link>
          </div>

          {/* Mobile: menu button */}
          <button
            onClick={() => setIsOpen(true)}
            className="md:hidden flex flex-col gap-1.5 p-2 -m-2"
            aria-label="Open menu"
            aria-expanded={isOpen}
          >
            <span className="w-6 h-0.5 bg-ink" />
            <span className="w-6 h-0.5 bg-ink" />
            <span className="w-6 h-0.5 bg-ink" />
          </button>
        </div>
      </div>

      {/* Mobile: full-screen menu */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-canvas flex flex-col px-5 pb-8"
          dir={isRtl ? 'rtl' : 'ltr'}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between h-16 shrink-0">
            <span className={`${displayFont} text-xl leading-none text-ink`}>{SITE_NAME[locale]}</span>
            <button
              onClick={() => setIsOpen(false)}
              className="relative w-6 h-6 p-2 -m-2"
              aria-label="Close menu"
            >
              <span className="absolute left-0 top-1/2 w-6 h-0.5 bg-ink rotate-45" />
              <span className="absolute left-0 top-1/2 w-6 h-0.5 bg-ink -rotate-45" />
            </button>
          </div>

          <div className="flex-1 flex flex-col justify-center gap-5 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={`/${locale}${item.href}`}
                onClick={() => setIsOpen(false)}
                className={`${displayFont} text-5xl leading-tight transition-colors ${
                  isActive(item.href) ? 'text-accent' : 'text-ink hover:text-accent'
                }`}
              >
                {item.label[locale]}
              </Link>
            ))}
            <Link
              href={contactHref}
              onClick={() => setIsOpen(false)}
              className={`${displayFont} mt-4 self-start rounded-full bg-accent text-white text-2xl leading-none px-8 py-4`}
            >
              {CTA_LABEL[locale]}
            </Link>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-5 shrink-0">
            <Link
              href={otherLocaleHref}
              onClick={() => setIsOpen(false)}
              className={`text-xl tracking-[0.1em] uppercase text-ink-secondary hover:text-accent transition-colors ${locale === 'en' ? 'font-display-he' : 'font-display'}`}
            >
              {locale === 'en' ? 'עברית' : 'English'}
            </Link>
            <div className="flex items-center gap-5 text-ink-secondary">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <InstagramIcon />
              </a>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <LinkedInIcon />
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
