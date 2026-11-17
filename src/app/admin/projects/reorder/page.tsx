'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAdminLang } from '@/lib/admin-i18n';

interface ProjectItem {
  slug: string;
  title: { en: string; he: string };
  image?: string;
  isPublished?: boolean;
  caseStudy?: boolean;
}

type Group = 'work' | 'illustration';

export default function ReorderProjectsPage() {
  const { t } = useAdminLang();
  const [group, setGroup] = useState<Group | null>(null);
  const [all, setAll] = useState<ProjectItem[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [dragged, setDragged] = useState<string | null>(null);

  // Which list we're reordering comes from the link: /admin/projects/reorder?group=work
  useEffect(() => {
    const g = new URLSearchParams(window.location.search).get('group');
    setGroup(g === 'illustration' ? 'illustration' : 'work');
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/projects');
        if (res.status === 401) { window.location.href = '/admin/login'; return; }
        const data = await res.json();
        setAll(data.projects || []);
      } catch {
        setError(t('loadFailed'));
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const inGroup = (p: ProjectItem) => (group === 'work' ? !!p.caseStudy : !p.caseStudy);

  // Rebuild the editable order whenever the group or the data changes.
  useEffect(() => {
    if (!group) return;
    setOrder(all.filter(inGroup).map((p) => p.slug));
    setSaved(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group, all]);

  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const projects = order.map((s) => bySlug.get(s)).filter(Boolean) as ProjectItem[];

  const onDragStart = (e: React.DragEvent, slug: string) => {
    setDragged(slug);
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };
  const onDrop = (e: React.DragEvent, targetSlug: string) => {
    e.preventDefault();
    if (!dragged || dragged === targetSlug) { setDragged(null); return; }
    const from = order.indexOf(dragged);
    const to = order.indexOf(targetSlug);
    if (from === -1 || to === -1) { setDragged(null); return; }
    const next = [...order];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setOrder(next);
    setSaved(false);
    setDragged(null);
  };

  const move = (index: number, dir: -1 | 1) => {
    const to = index + dir;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[index], next[to]] = [next[to], next[index]];
    setOrder(next);
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/admin/projects/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slugs: order }),
      });
      if (!res.ok) throw new Error();
      setSaved(true);
    } catch {
      setError(t('saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !group) return <div className="p-8">{t('loading')}</div>;

  const tab = (g: Group, label: string) => (
    <Link
      href={`/admin/projects/reorder?group=${g}`}
      onClick={(e) => {
        e.preventDefault();
        setGroup(g);
        window.history.replaceState(null, '', `/admin/projects/reorder?group=${g}`);
      }}
      className={group === g ? 'admin-btn-dark' : 'admin-btn'}
    >
      {label}
    </Link>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8 md:py-10">
      <Link href="/admin" className="text-ink-secondary hover:text-ink mb-6 block text-sm">
        {t('backToDashboard')}
      </Link>

      <div className="flex items-center justify-between gap-3 mb-2">
        <h1 className="font-display text-3xl md:text-4xl">
          {group === 'work' ? t('reorderWork') : t('reorderIllustration')}
        </h1>
        <button onClick={handleSave} disabled={saving} className="admin-btn-primary">
          {saving ? t('saving') : saved ? t('saved') : t('saveOrder')}
        </button>
      </div>

      <div className="flex gap-2 my-4">
        {tab('work', t('work'))}
        {tab('illustration', t('illustration'))}
      </div>

      <p className="text-sm text-ink-secondary mb-6">
        {group === 'work' ? t('reorderHelpWork') : t('reorderHelpIllustration')}
      </p>

      {error && <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>}

      <ul className="space-y-2">
        {projects.map((p, idx) => (
          <li
            key={p.slug}
            draggable
            onDragStart={(e) => onDragStart(e, p.slug)}
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, p.slug)}
            className={`admin-card flex items-center gap-3 px-3 py-2 cursor-move transition-all ${
              dragged === p.slug ? 'opacity-50' : 'hover:border-ink/30'
            }`}
          >
            <span className="text-ink-muted select-none" aria-hidden>⠿</span>
            <span className="w-7 text-center text-sm text-ink-muted">{idx + 1}</span>
            {p.image ? (
              <img
                src={p.image}
                alt=""
                onError={(e) => ((e.currentTarget as HTMLImageElement).style.visibility = 'hidden')}
                className="w-12 h-12 object-cover rounded-md border border-border"
              />
            ) : (
              <div className="w-12 h-12 rounded-md border border-border bg-canvas" />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate" dir="auto">{p.title.en}</p>
              <p className="text-sm text-ink-muted truncate" dir="rtl" style={{ textAlign: 'start' }}>{p.title.he}</p>
            </div>
            {!p.isPublished && <span className="admin-badge admin-badge-draft">{t('draft')}</span>}
            <div className="flex flex-col">
              <button onClick={() => move(idx, -1)} disabled={idx === 0} className="px-2 text-ink-secondary hover:text-ink disabled:opacity-30" aria-label={t('moveUp')}>▲</button>
              <button onClick={() => move(idx, 1)} disabled={idx === projects.length - 1} className="px-2 text-ink-secondary hover:text-ink disabled:opacity-30" aria-label={t('moveDown')}>▼</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
