'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ImageOrderer } from '@/components/admin/ImageOrderer';
import { Section, Field, CardImagePicker } from '@/components/admin/FormParts';
import { useAdminLang } from '@/lib/admin-i18n';

type LT = { en: string; he: string };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default function NewProjectPage() {
  const router = useRouter();
  const { t } = useAdminLang();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [toolInput, setToolInput] = useState('');
  const [dirty, setDirty] = useState(false);

  const [formData, setFormData] = useState({
    slug: '',
    folder: '',
    year: new Date().getFullYear(),
    featured: false,
    accent: '#0030F6',
    image: '',
    mainImageUrl: '',
    videoUrl: '',
    title: { en: '', he: '' } as LT,
    subtitle: { en: '', he: '' } as LT,
    description: { en: '', he: '' } as LT,
    role: { en: '', he: '' } as LT,
    award: { en: '', he: '' } as LT,
    tags: { en: '', he: '' } as LT,
    externalUrl: '',
    tools: [] as string[],
    isPublished: false,
    caseStudy: false,
    cloudinaryTag: '',
    imageOrder: '',
    displayMode: 'grid' as 'grid' | 'carousel',
    selectedImages: '',
  });

  const update = (patch: Partial<typeof formData>) => {
    setDirty(true);
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const setLT = (field: 'title' | 'subtitle' | 'description' | 'role' | 'award' | 'tags', lang: 'en' | 'he', value: string) => {
    setDirty(true);
    setFormData((prev) => {
      const next = { ...prev, [field]: { ...prev[field], [lang]: value } };
      // Suggest a page address from the English title until you type your own.
      if (field === 'title' && lang === 'en' && !slugTouched) next.slug = slugify(value);
      return next;
    });
  };

  // Warn before leaving a half-filled form.
  useEffect(() => {
    if (!dirty || success) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty, success]);

  const addTool = () => {
    const v = toolInput.trim();
    if (v && !formData.tools.includes(v)) {
      update({ tools: [...formData.tools, v] });
      setToolInput('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = { ...formData, slug: slugify(formData.slug) };
      if (!payload.slug) throw new Error(t('slugLabel'));
      const response = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t('createFailed'));

      setSuccess(t('created'));
      setTimeout(() => {
        // A new case study needs its page built in the layout editor, so go to its edit page.
        router.push(formData.caseStudy ? `/admin/projects/${payload.slug}/edit` : '/admin');
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('createFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 pt-8 pb-32">
      <Link href="/admin" className="text-ink-secondary hover:text-ink mb-5 block text-sm">
        {t('backToDashboard')}
      </Link>
      <h1 className="font-display text-3xl md:text-4xl mb-8">{t('newProjectTitle')}</h1>

      {error && <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>}
      {success && <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-lg mb-6 text-sm">{success}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* VISIBILITY */}
        <Section title={t('secVisibility')}>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.isPublished}
              onChange={(e) => update({ isPublished: e.target.checked })}
              className="w-5 h-5 accent-[#0030F6]"
            />
            <span className="font-medium">{formData.isPublished ? t('publishedLabel') : t('draftLabel')}</span>
          </label>

          <div className="border-t border-border pt-5 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.caseStudy}
                onChange={(e) => update({ caseStudy: e.target.checked })}
                className="w-5 h-5 accent-[#0030F6]"
              />
              <span className="font-medium">{t('caseStudyLabel')}</span>
            </label>
            <p className="text-xs text-ink-muted">
              {formData.caseStudy ? `${t('caseStudyOn')} ${t('newCaseStudyHint')}` : t('caseStudyOff')}
            </p>
            {formData.caseStudy && (
              <Field label={t('tagsTitle')}>
                <input type="text" dir="ltr" placeholder="Branding, Pin design, Typography" value={formData.tags.en} onChange={(e) => setLT('tags', 'en', e.target.value)} className="admin-input mb-2" />
                <input type="text" dir="rtl" placeholder="מיתוג, עיצוב סיכה, טיפוגרפיה" value={formData.tags.he} onChange={(e) => setLT('tags', 'he', e.target.value)} className="admin-input" />
              </Field>
            )}
          </div>
        </Section>

        {/* TITLES & TEXT */}
        <Section title={t('secTexts')}>
          <Field label={t('titleLabel')}>
            <input type="text" dir="ltr" placeholder="Title (English)" value={formData.title.en} onChange={(e) => setLT('title', 'en', e.target.value)} className="admin-input mb-2" required />
            <input type="text" dir="rtl" placeholder="כותרת (עברית)" value={formData.title.he} onChange={(e) => setLT('title', 'he', e.target.value)} className="admin-input" required />
          </Field>

          <Field label={t('slugLabel')} hint={t('slugHint')}>
            <input
              type="text"
              dir="ltr"
              placeholder="my-project"
              value={formData.slug}
              onChange={(e) => {
                setSlugTouched(true);
                update({ slug: e.target.value });
              }}
              className="admin-input"
              required
            />
          </Field>

          <Field label={t('subtitleLabel')}>
            <input type="text" dir="ltr" placeholder="Subtitle (English)" value={formData.subtitle.en} onChange={(e) => setLT('subtitle', 'en', e.target.value)} className="admin-input mb-2" />
            <input type="text" dir="rtl" placeholder="כותרת משנה (עברית)" value={formData.subtitle.he} onChange={(e) => setLT('subtitle', 'he', e.target.value)} className="admin-input" />
          </Field>

          <Field label={t('awardLabel')} hint={t('awardHint')}>
            <input type="text" dir="ltr" placeholder="1st prize, Piece of History competition" value={formData.award.en} onChange={(e) => setLT('award', 'en', e.target.value)} className="admin-input mb-2" />
            <input type="text" dir="rtl" placeholder="מקום ראשון בתחרות פיסת היסטוריה" value={formData.award.he} onChange={(e) => setLT('award', 'he', e.target.value)} className="admin-input" />
          </Field>

          <Field label={t('descriptionLabel')} hint={formData.caseStudy ? t('descriptionHintCase') : t('descriptionHintGallery')}>
            <textarea dir="ltr" placeholder="Description (English)" value={formData.description.en} onChange={(e) => setLT('description', 'en', e.target.value)} className="admin-input mb-2" rows={5} required />
            <textarea dir="rtl" placeholder="תיאור (עברית)" value={formData.description.he} onChange={(e) => setLT('description', 'he', e.target.value)} className="admin-input" rows={5} required />
          </Field>

          <Field label={t('roleLabel')}>
            <input type="text" dir="ltr" placeholder="Role (English)" value={formData.role.en} onChange={(e) => setLT('role', 'en', e.target.value)} className="admin-input mb-2" />
            <input type="text" dir="rtl" placeholder="תפקיד (עברית)" value={formData.role.he} onChange={(e) => setLT('role', 'he', e.target.value)} className="admin-input" />
          </Field>
        </Section>

        {/* IMAGES */}
        <Section title={t('secImages')}>
          <Field label={t('cloudinaryTag')} hint={formData.caseStudy ? t('cloudinaryHintCase') : t('cloudinaryHintGallery')}>
            <input type="text" dir="ltr" placeholder="e.g. nili" value={formData.cloudinaryTag} onChange={(e) => update({ cloudinaryTag: e.target.value })} className="admin-input" />
          </Field>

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

          {formData.cloudinaryTag && (
            <CardImagePicker
              tag={formData.cloudinaryTag}
              selectedUrl={formData.image || formData.mainImageUrl}
              onSelect={(url) => update({ image: url, mainImageUrl: url })}
            />
          )}

          <Field label={t('imageUrlLabel')}>
            <input type="url" dir="ltr" placeholder="https://res.cloudinary.com/…" value={formData.image} onChange={(e) => update({ image: e.target.value, mainImageUrl: e.target.value })} className="admin-input" />
          </Field>

          {formData.cloudinaryTag && !formData.caseStudy && (
            <div className="border border-border rounded-lg p-3 bg-white">
              <h3 className="text-sm font-medium mb-3">{t('reorderGallery')}</h3>
              <ImageOrderer
                tag={formData.cloudinaryTag}
                currentOrder={formData.imageOrder}
                onChange={(o) => update({ imageOrder: o })}
                selectable
                selected={formData.selectedImages}
                onSelectionChange={(s) => update({ selectedImages: s })}
              />
            </div>
          )}

          <Field label={t('videoLabel')}>
            <input type="text" dir="ltr" placeholder="nili-video" value={formData.videoUrl} onChange={(e) => update({ videoUrl: e.target.value })} className="admin-input" />
          </Field>
        </Section>

        {/* DETAILS */}
        <Section title={t('secDetails')}>
          <Field label={t('toolsLabel')}>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                dir="ltr"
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
            {formData.tools.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tools.map((tool, idx) => (
                  <span key={tool} className="bg-canvas border border-border px-3 py-1 rounded-full text-sm flex items-center gap-2">
                    {tool}
                    <button type="button" onClick={() => update({ tools: formData.tools.filter((_, i) => i !== idx) })} className="text-red-600 hover:text-red-800 font-bold" aria-label="Remove">×</button>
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
              <input type="color" value={formData.accent} onChange={(e) => update({ accent: e.target.value })} className="admin-input h-[42px] p-1" />
            </Field>
          </div>

          <Field label={t('folderLabel')} hint={t('folderHint')}>
            <input type="text" dir="ltr" value={formData.folder} onChange={(e) => update({ folder: e.target.value })} className="admin-input" />
          </Field>

          <Field label={t('detailsUrl')}>
            <input type="url" dir="ltr" placeholder="https://…" value={formData.externalUrl} onChange={(e) => update({ externalUrl: e.target.value })} className="admin-input" />
          </Field>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={formData.featured} onChange={(e) => update({ featured: e.target.checked })} className="w-5 h-5 accent-[#0030F6]" />
            <span className="font-medium">{t('featuredLabel')}</span>
          </label>
        </Section>

        {/* STICKY CREATE BAR */}
        <div className="fixed bottom-0 inset-x-0 z-30 bg-canvas/95 backdrop-blur border-t border-border">
          <div className="max-w-2xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
            <span className="text-sm text-amber-700 font-medium" aria-live="polite">
              {dirty && !success ? t('unsaved') : ''}
            </span>
            <button type="submit" disabled={loading || !!success} className="admin-btn-primary">
              {loading ? t('creating') : t('createProject')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
