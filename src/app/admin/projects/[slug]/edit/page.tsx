'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ImageOrderer } from '@/components/admin/ImageOrderer';
import { ConfirmDialog } from '@/components/admin/ConfirmDialog';
import { Section, Field, CardImagePicker } from '@/components/admin/FormParts';
import { useAdminLang } from '@/lib/admin-i18n';

type LT = { en: string; he: string };
const emptyLT: LT = { en: '', he: '' };

interface ProjectMeta {
  slug: string;
  folder: string;
  year: number;
  featured: boolean;
  accent: string;
  videoUrl?: string;
  image: string;
  title: { en: string; he: string };
  subtitle?: { en: string; he: string };
  award?: { en: string; he: string };
  description: { en: string; he: string };
  role?: { en: string; he: string };
  tools?: string[];
  externalUrl?: string;
  cloudinaryTag?: string;
  imageOrder?: string;
  mainImageUrl?: string;
  isPublished?: boolean;
  displayMode?: 'grid' | 'carousel';
  selectedImages?: string;
  caseStudy?: boolean;
  tags?: LT;
  stats?: { value: string; label: LT }[];
  statsNote?: LT;
  closingTitle?: LT;
  closingText?: LT;
  halfImages?: string;
  thirdImages?: string;
  externalLabel?: LT;
}

export default function EditProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const router = useRouter();
  const { t } = useAdminLang();
  const [slug, setSlug] = useState<string>('');
  const [formData, setFormData] = useState<ProjectMeta | null>(null);
  const initial = useRef<string>('');
  const [toolInput, setToolInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    params.then((p) => {
      setSlug(p.slug);
      fetchProject(p.slug);
    });
  }, [params]);

  const fetchProject = async (slug: string) => {
    try {
      const res = await fetch(`/api/admin/projects/${slug}`);
      if (res.status === 401) { window.location.href = '/admin/login'; return; }
      if (!res.ok) throw new Error('Failed to fetch project');
      const data = await res.json();
      setFormData(data);
      initial.current = JSON.stringify(data);
    } catch {
      setError(t('notFound'));
    } finally {
      setLoading(false);
    }
  };

  const dirty = !!formData && JSON.stringify(formData) !== initial.current;

  // Warn before closing the tab or following a link with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const update = (patch: Partial<ProjectMeta>) => {
    setJustSaved(false);
    setFormData((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const handleMainImageSelect = (url: string) => update({ image: url, mainImageUrl: url });

  const addTool = () => {
    if (!formData) return;
    const trimmed = toolInput.trim();
    const currentTools = formData.tools || [];
    if (trimmed && !currentTools.includes(trimmed)) {
      update({ tools: [...currentTools, trimmed] });
      setToolInput('');
    }
  };

  const removeTool = (index: number) => {
    if (!formData) return;
    update({ tools: (formData.tools || []).filter((_, i) => i !== index) });
  };

  const setLT = (key: 'tags' | 'subtitle' | 'award' | 'role' | 'externalLabel', lang: 'en' | 'he', value: string) => {
    if (!formData) return;
    update({ [key]: { ...(formData[key] || emptyLT), [lang]: value } } as Partial<ProjectMeta>);
  };

  const save = async (andClose: boolean) => {
    if (!formData) return;
    setSaving(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/projects/${slug}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        // The page layout (blocks) is saved by the layout editor. Leaving it out here
        // means this form can never overwrite a newer layout with an old copy.
        body: JSON.stringify({ ...formData, blocks: undefined, pageStyle: undefined }),
      });
      if (!res.ok) throw new Error('Failed to update project');
      initial.current = JSON.stringify(formData);
      setJustSaved(true);
      if (andClose) router.push('/admin');
    } catch {
      setError(t('updateFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/admin/projects/${slug}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete project');
      initial.current = JSON.stringify(formData); // nothing left to lose
      router.push('/admin');
    } catch {
      setError(t('deleteFailed'));
    } finally {
      setConfirmDelete(false);
    }
  };

  if (loading) return <div className="p-8">{t('loading')}</div>;
  if (!formData) return <div className="p-8">{error || t('notFound')}</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 pt-8 pb-32">
      <a href="/admin" className="text-ink-secondary hover:text-ink mb-5 block text-sm">{t('backToDashboard')}</a>
      <h1 className="font-display text-3xl md:text-4xl mb-8">
        {t('edit_')} {formData.title.en}
      </h1>

      {error && <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save(false);
        }}
        className="space-y-6"
      >
        {/* VISIBILITY */}
        <Section title={t('secVisibility')}>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={!!formData.isPublished}
              onChange={(e) => update({ isPublished: e.target.checked })}
              className="w-5 h-5 accent-[#0030F6]"
            />
            <span className="font-medium">{formData.isPublished ? t('publishedLabel') : t('draftLabel')}</span>
          </label>

          <div className="border-t border-border pt-5 space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={!!formData.caseStudy}
                onChange={(e) => update({ caseStudy: e.target.checked })}
                className="w-5 h-5 accent-[#0030F6]"
              />
              <span className="font-medium">{t('caseStudyLabel')}</span>
            </label>
            <p className="text-xs text-ink-muted">{formData.caseStudy ? t('caseStudyOn') : t('caseStudyOff')}</p>

            {formData.caseStudy && (
              <>
                <div>
                  <a href={`/admin/projects/${slug}/design`} className="admin-btn-primary no-underline">
                    {t('openDesign')}
                  </a>
                  <p className="text-xs text-ink-muted mt-2">{t('saveFirstHint')}</p>
                </div>

                <Field label={t('tagsTitle')}>
                  <input type="text" dir="ltr" placeholder="Branding, Pin design, Typography" value={formData.tags?.en || ''} onChange={(e) => setLT('tags', 'en', e.target.value)} className="admin-input mb-2" />
                  <input type="text" dir="rtl" placeholder="מיתוג, עיצוב סיכה, טיפוגרפיה" value={formData.tags?.he || ''} onChange={(e) => setLT('tags', 'he', e.target.value)} className="admin-input" />
                </Field>
              </>
            )}
          </div>
        </Section>

        {/* TITLES & TEXT */}
        <Section title={t('secTexts')}>
          <Field label={t('titleLabel')}>
            <input type="text" dir="ltr" placeholder="Title (English)" value={formData.title.en} onChange={(e) => update({ title: { ...formData.title, en: e.target.value } })} className="admin-input mb-2" />
            <input type="text" dir="rtl" placeholder="כותרת (עברית)" value={formData.title.he} onChange={(e) => update({ title: { ...formData.title, he: e.target.value } })} className="admin-input" />
          </Field>

          <Field label={t('subtitleLabel')}>
            <input type="text" dir="ltr" placeholder="Subtitle (English)" value={formData.subtitle?.en || ''} onChange={(e) => setLT('subtitle', 'en', e.target.value)} className="admin-input mb-2" />
            <input type="text" dir="rtl" placeholder="כותרת משנה (עברית)" value={formData.subtitle?.he || ''} onChange={(e) => setLT('subtitle', 'he', e.target.value)} className="admin-input" />
          </Field>

          <Field label={t('awardLabel')} hint={t('awardHint')}>
            <input type="text" dir="ltr" placeholder="1st prize, Piece of History competition" value={formData.award?.en || ''} onChange={(e) => setLT('award', 'en', e.target.value)} className="admin-input mb-2" />
            <input type="text" dir="rtl" placeholder="מקום ראשון בתחרות פיסת היסטוריה" value={formData.award?.he || ''} onChange={(e) => setLT('award', 'he', e.target.value)} className="admin-input" />
          </Field>

          <Field label={t('descriptionLabel')} hint={formData.caseStudy ? t('descriptionHintCase') : t('descriptionHintGallery')}>
            <textarea dir="ltr" placeholder="Description (English)" value={formData.description.en} onChange={(e) => update({ description: { ...formData.description, en: e.target.value } })} className="admin-input mb-2" rows={6} />
            <textarea dir="rtl" placeholder="תיאור (עברית)" value={formData.description.he} onChange={(e) => update({ description: { ...formData.description, he: e.target.value } })} className="admin-input" rows={6} />
          </Field>

          <Field label={t('roleLabel')}>
            <input type="text" dir="ltr" placeholder="Role (English)" value={formData.role?.en || ''} onChange={(e) => setLT('role', 'en', e.target.value)} className="admin-input mb-2" />
            <input type="text" dir="rtl" placeholder="תפקיד (עברית)" value={formData.role?.he || ''} onChange={(e) => setLT('role', 'he', e.target.value)} className="admin-input" />
          </Field>
        </Section>

        {/* IMAGES */}
        <Section title={t('secImages')}>
          <Field label={t('cloudinaryTag')} hint={formData.caseStudy ? t('cloudinaryHintCase') : t('cloudinaryHintGallery')}>
            <input type="text" dir="ltr" placeholder="e.g. nili" value={formData.cloudinaryTag || ''} onChange={(e) => update({ cloudinaryTag: e.target.value })} className="admin-input" />
          </Field>

          {/* DISPLAY MODE: grid (default) or carousel — galleries only */}
          {!formData.caseStudy && (
            <label className="flex items-center gap-3 p-3 rounded-lg bg-canvas border border-border cursor-pointer">
              <input
                type="checkbox"
                checked={formData.displayMode === 'carousel'}
                onChange={(e) => update({ displayMode: e.target.checked ? 'carousel' : 'grid' })}
                className="w-5 h-5 accent-[#0030F6]"
              />
              <span className="text-sm">
                <span className="font-medium">{t('carousel')}</span>
                <span className="text-ink-muted">{t('carouselHint')}</span>
              </span>
            </label>
          )}

          {/* Card image picker: only images that actually load, larger previews */}
          {formData.cloudinaryTag && (
            <CardImagePicker
              tag={formData.cloudinaryTag}
              selectedUrl={formData.image || formData.mainImageUrl}
              onSelect={handleMainImageSelect}
            />
          )}

          {/* Reorder + choose which images to show — galleries only; block pages place each image themselves */}
          {formData.cloudinaryTag && !formData.caseStudy && (
            <div className="border border-border rounded-lg p-3 bg-white">
              <h3 className="text-sm font-medium mb-3">{t('reorderGallery')}</h3>
              <ImageOrderer
                tag={formData.cloudinaryTag}
                currentOrder={formData.imageOrder || ''}
                onChange={(o) => setFormData((prev) => (prev ? { ...prev, imageOrder: o } : prev))}
                selectable
                selected={formData.selectedImages || ''}
                onSelectionChange={(s) => setFormData((prev) => (prev ? { ...prev, selectedImages: s } : prev))}
              />
            </div>
          )}
        </Section>

        {/* DETAILS */}
        <Section title={t('secDetails')}>
          <Field label={t('toolsLabel')}>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                placeholder={t('addToolPlaceholder')}
                value={toolInput}
                onChange={(e) => setToolInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTool();
                  }
                }}
                className="admin-input flex-1"
              />
              <button type="button" onClick={addTool} className="admin-btn-dark">{t('add')}</button>
            </div>
            {formData.tools && formData.tools.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tools.map((tool, idx) => (
                  <span key={idx} className="bg-canvas border border-border px-3 py-1 rounded-full text-sm flex items-center gap-2">
                    {tool}
                    <button type="button" onClick={() => removeTool(idx)} className="text-red-600 hover:text-red-800 font-bold" aria-label="Remove">×</button>
                  </span>
                ))}
              </div>
            )}
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label={t('detailsYear')}>
              <input type="number" value={formData.year} onChange={(e) => update({ year: parseInt(e.target.value) })} className="admin-input" />
            </Field>
            <Field label={t('detailsAccent')}>
              <input type="text" value={formData.accent} onChange={(e) => update({ accent: e.target.value })} className="admin-input" />
            </Field>
          </div>

          <Field label={t('detailsUrl')}>
            <input type="text" dir="ltr" placeholder="https://…" value={formData.externalUrl || ''} onChange={(e) => update({ externalUrl: e.target.value })} className="admin-input" />
          </Field>

          <Field label={t('detailsUrlLabel')}>
            <input type="text" dir="ltr" placeholder="See it at Piece of History" value={formData.externalLabel?.en || ''} onChange={(e) => setLT('externalLabel', 'en', e.target.value)} className="admin-input mb-2" />
            <input type="text" dir="rtl" placeholder="לסיכה באתר פיסת היסטוריה" value={formData.externalLabel?.he || ''} onChange={(e) => setLT('externalLabel', 'he', e.target.value)} className="admin-input" />
          </Field>
        </Section>

        <div className="pt-2">
          <button type="button" onClick={() => setConfirmDelete(true)} className="admin-btn-danger">
            {t('deleteProject')}
          </button>
        </div>

        {/* STICKY SAVE BAR */}
        <div className="fixed bottom-0 inset-x-0 z-30 bg-canvas/95 backdrop-blur border-t border-border">
          <div className="max-w-2xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
            <span className={`text-sm ${dirty ? 'text-amber-700 font-medium' : 'text-ink-muted'}`} aria-live="polite">
              {dirty ? t('unsaved') : justSaved ? t('allSaved') : ''}
            </span>
            <div className="flex items-center gap-2">
              <button type="submit" disabled={saving || !dirty} className="admin-btn">
                {saving ? t('saving') : t('save')}
              </button>
              <button type="button" disabled={saving} onClick={() => save(true)} className="admin-btn-primary">
                {t('saveClose')}
              </button>
            </div>
          </div>
        </div>
      </form>

      <ConfirmDialog
        isOpen={confirmDelete}
        title={t('deleteProjectTitle')}
        message={`${t('deleteProjectText')} (${formData.title.en})`}
        confirmText={t('delete')}
        cancelText={t('cancel')}
        isDangerous
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
