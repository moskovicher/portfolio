'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { useAdminLang } from '@/lib/admin-i18n';

interface Item {
  slug: string;
  title: { en: string; he: string };
  image?: string;
  isPublished?: boolean;
  caseStudy?: boolean;
}

interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read?: boolean;
}

export default function AdminDashboard() {
  const { t, lang } = useAdminLang();
  const [projects, setProjects] = useState<Item[]>([]);
  const [shop, setShop] = useState<Item[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    async function loadAll() {
      try {
        const [pRes, sRes, mRes] = await Promise.all([
          fetch('/api/admin/projects'),
          fetch('/api/admin/shop'),
          fetch('/api/admin/messages'),
        ]);

        if (pRes.status === 401) {
          window.location.href = '/admin/login';
          return;
        }

        const pData = await pRes.json();
        const sData = await sRes.json();
        const mData = await mRes.json();

        setProjects(pData.projects || []);
        setShop(sData.products || []);
        setMessages(mData.messages || []);
      } catch {
        setError('load');
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  const work = projects.filter((p) => p.caseStudy);
  const illustration = projects.filter((p) => !p.caseStudy);
  const unread = messages.filter((m) => !m.read).length;

  // Flip Published / Draft right from the list. Optimistic; rolls back if the save fails.
  const togglePublished = async (slug: string, isPublished: boolean) => {
    setError('');
    setProjects((prev) => prev.map((p) => (p.slug === slug ? { ...p, isPublished } : p)));
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setProjects((prev) => prev.map((p) => (p.slug === slug ? { ...p, isPublished: !isPublished } : p)));
      setError('toggle');
    }
  };

  const setRead = async (id: string, read: boolean) => {
    setError('');
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read } : m)));
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, read }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: !read } : m)));
      setError('message');
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(toDelete.id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setMessages((prev) => prev.filter((m) => m.id !== toDelete.id));
    } catch {
      setError('message');
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  if (loading) return <div className="p-8 text-ink">{t('loading')}</div>;

  const errorText =
    error === 'load' ? t('loadFailed') : error === 'toggle' ? t('toggleFailed') : error === 'message' ? t('messageFailed') : '';

  const chips = [
    { href: '#work', label: t('work'), count: String(work.length) },
    { href: '#illustration', label: t('illustration'), count: String(illustration.length) },
    { href: '#shop', label: t('shop'), count: String(shop.length) },
    { href: '#messages', label: t('messages'), count: unread > 0 ? `${unread} ${t('new')}` : String(messages.length), highlight: unread > 0 },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8 md:py-10">
      <h1 className="font-display text-4xl md:text-5xl mb-6">{t('dashboard')}</h1>

      <nav className="flex flex-wrap gap-2 mb-10" aria-label="Sections">
        {chips.map((c) => (
          <a
            key={c.href}
            href={c.href}
            className={`admin-btn ${c.highlight ? '!border-accent !text-accent' : ''}`}
          >
            {c.label}
            <span className="text-ink-muted">{c.count}</span>
          </a>
        ))}
      </nav>

      {errorText && (
        <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{errorText}</div>
      )}

      <Section
        id="work"
        title={t('work')}
        hint={t('workHint')}
        items={work}
        editBase="/admin/projects"
        viewBase="/en/portfolio"
        newHref="/admin/projects/new"
        reorderHref="/admin/projects/reorder?group=work"
        onToggle={togglePublished}
      />

      <Section
        id="illustration"
        title={t('illustration')}
        hint={t('illustrationHint')}
        items={illustration}
        editBase="/admin/projects"
        viewBase="/en/portfolio"
        newHref="/admin/projects/new"
        reorderHref="/admin/projects/reorder?group=illustration"
        onToggle={togglePublished}
      />

      <Section
        id="shop"
        title={t('shop')}
        items={shop}
        editBase="/admin/shop"
        viewBase="/en/shop"
        newHref="/admin/shop/new"
      />

      {/* Contact messages */}
      <section id="messages" className="mb-12 scroll-mt-20">
        <div className="flex items-baseline gap-3 mb-4 pb-2 border-b border-border">
          <h2 className="font-display text-2xl">{t('messages')}</h2>
          {messages.length > 0 && (
            <span className="text-sm text-ink-secondary">
              {messages.length}
              {unread > 0 && ` · ${unread} ${t('new')}`}
            </span>
          )}
        </div>
        {messages.length === 0 ? (
          <p className="text-ink-secondary text-sm py-2">{t('noMessages')}</p>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <article
                key={m.id}
                className={`admin-card px-4 py-3 ${!m.read ? 'border-accent/60 bg-white' : ''}`}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span className="font-medium flex items-center gap-2 min-w-0">
                    {!m.read && <span className="w-2 h-2 rounded-full bg-accent shrink-0" aria-label={t('new')} />}
                    <span className="truncate">{m.name}</span>
                  </span>
                  <time className="text-xs text-ink-muted whitespace-nowrap">
                    {new Date(m.createdAt).toLocaleString(lang === 'he' ? 'he-IL' : 'en-GB')}
                  </time>
                </div>
                <p className="text-sm mt-2 whitespace-pre-line" dir="auto">{m.message}</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (lang === 'he' ? 'ההודעה שלך' : 'your message'))}`}
                    className="admin-btn-primary"
                  >
                    {t('reply')}
                  </a>
                  <button type="button" className="admin-btn" onClick={() => setRead(m.id, !m.read)}>
                    {m.read ? t('markUnread') : t('markRead')}
                  </button>
                  <button type="button" className="admin-btn-danger" onClick={() => setToDelete(m)}>
                    {t('delete')}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={!!toDelete}
        title={t('deleteMessageTitle')}
        message={t('deleteMessageText')}
        confirmText={t('delete')}
        cancelText={t('cancel')}
        isDangerous
        isLoading={busy}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      dir="ltr"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-emerald-500' : 'bg-stone-300'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-[22px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

function Section({
  id,
  title,
  hint,
  items,
  editBase,
  viewBase,
  newHref,
  reorderHref,
  onToggle,
}: {
  id: string;
  title: string;
  hint?: string;
  items: Item[];
  editBase: string;
  viewBase: string;
  newHref: string;
  reorderHref?: string;
  onToggle?: (slug: string, isPublished: boolean) => void;
}) {
  const { t, lang } = useAdminLang();
  const rtl = lang === 'he';

  return (
    <section id={id} className="mb-12 scroll-mt-20">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4 pb-2 border-b border-border">
        <div>
          <h2 className="font-display text-2xl">
            {title} <span className="text-sm font-body text-ink-muted">{items.length}</span>
          </h2>
          {hint && <p className="text-sm text-ink-secondary mt-1">{hint}</p>}
        </div>
        <div className="flex items-center gap-2">
          {reorderHref && items.length > 1 && (
            <Link href={reorderHref} className="admin-btn">
              {t('reorder')}
            </Link>
          )}
          <Link href={newHref} className="admin-btn-primary">
            {t('newItem')}
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-ink-secondary text-sm py-2">{t('nothingHere')}</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.slug}
              className="admin-card flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-3 py-3 hover:border-ink/30 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.image ? (
                  <img
                    src={item.image}
                    alt=""
                    loading="lazy"
                    onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')}
                    className="w-14 h-14 rounded-md object-cover border border-border bg-canvas shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-md border border-border bg-canvas shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="font-medium truncate" dir="auto">{item.title.en}</p>
                  <p className="text-ink-muted text-sm truncate" dir="rtl" style={{ textAlign: rtl ? 'right' : 'left' }}>
                    {item.title.he}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {onToggle ? (
                  <label className="flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
                    <Switch
                      checked={!!item.isPublished}
                      onChange={(v) => onToggle(item.slug, v)}
                      label={item.isPublished ? t('published') : t('draft')}
                    />
                    <span className="w-16">{item.isPublished ? t('published') : t('draft')}</span>
                  </label>
                ) : (
                  <span className={`admin-badge ${item.isPublished ? 'admin-badge-pub' : 'admin-badge-draft'}`}>
                    {item.isPublished ? t('published') : t('draft')}
                  </span>
                )}
                <Link href={`${editBase}/${item.slug}/edit`} className="admin-btn-dark">
                  {t('edit')}
                </Link>
                <a
                  href={`${viewBase}/${item.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admin-btn"
                >
                  {t('view')}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
