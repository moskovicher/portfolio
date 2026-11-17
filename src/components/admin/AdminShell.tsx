'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AdminLangProvider, useAdminLang } from '@/lib/admin-i18n';

function Header() {
  const { lang, setLang, t } = useAdminLang();
  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  };

  return (
    <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur border-b border-border">
      <div className="max-w-5xl mx-auto px-4 md:px-8 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-5 min-w-0">
          <Link href="/admin" className="font-display text-xl leading-none whitespace-nowrap">
            Shachar · {t('adminTitle')}
          </Link>
          <nav className="hidden sm:flex items-center gap-4 text-sm text-ink-secondary">
            <Link href="/admin" className="hover:text-accent transition-colors">{t('dashboard')}</Link>
            <a href="/en" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
              {t('viewSite')} ↗
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex rounded-full border border-border overflow-hidden text-sm" role="group" aria-label="Language">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 transition-colors ${lang === 'en' ? 'bg-ink text-canvas' : 'hover:bg-surface'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('he')}
              className={`px-3 py-1 transition-colors ${lang === 'he' ? 'bg-ink text-canvas' : 'hover:bg-surface'}`}
            >
              עב
            </button>
          </div>
          <button type="button" onClick={logout} className="admin-btn">
            {t('logout')}
          </button>
        </div>
      </div>
    </header>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const { lang } = useAdminLang();
  // The login page and the full-screen layout editor have their own chrome.
  const bare = pathname.startsWith('/admin/login') || pathname.endsWith('/design');

  return (
    <div
      dir={!bare && lang === 'he' ? 'rtl' : undefined}
      className={`admin-root ${!bare && lang === 'he' ? 'admin-he' : ''} min-h-screen bg-canvas text-ink`}
    >
      {!bare && <Header />}
      {children}
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminLangProvider>
      <Frame>{children}</Frame>
    </AdminLangProvider>
  );
}
