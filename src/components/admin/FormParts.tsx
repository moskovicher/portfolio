'use client';

import { useEffect, useState } from 'react';
import { useAdminLang } from '@/lib/admin-i18n';

/** A titled card that groups related fields. */
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="admin-card p-5 md:p-6 space-y-5">
      <h2 className="font-display text-2xl">{title}</h2>
      {children}
    </section>
  );
}

/** A label (with optional hint) above one or more inputs. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold mb-1">{label}</h3>
      {hint && <p className="text-xs text-ink-muted mb-2">{hint}</p>}
      {children}
    </div>
  );
}

type CloudImage = { url: string; publicId: string; resourceType?: string };

/**
 * Loads the images carrying a Cloudinary tag and lets you click one to be the card image.
 * Only images that actually load are shown, so there are no empty tiles.
 */
export function CardImagePicker({
  tag,
  selectedUrl,
  onSelect,
}: {
  tag: string;
  selectedUrl?: string;
  onSelect: (url: string) => void;
}) {
  const { t } = useAdminLang();
  const [images, setImages] = useState<CloudImage[]>([]);
  const [broken, setBroken] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!tag) {
      setImages([]);
      setError('');
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/gallery/${encodeURIComponent(tag)}?fresh=1`);
        const data = await res.json();
        if (cancelled) return;
        setImages(data.images || []);
        setBroken(new Set());
        setError(res.ok ? '' : data.detail || data.error || 'Cloudinary did not respond');
      } catch {
        if (cancelled) return;
        setImages([]);
        setError('Could not reach the gallery API');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 400); // wait for typing to pause
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [tag]);

  const visible = images.filter((m) => m.resourceType !== 'video' && !broken.has(m.url));
  if (!tag) return null;

  return (
    <div className="space-y-3">
      {error && (
        <div className="border border-red-300 bg-red-50 text-red-800 p-4 rounded-lg text-sm">
          <strong>{t('cloudinaryError')}</strong> {t('cloudinaryErrorText')}
          <div className="mt-1 text-xs opacity-80">{t('cloudinarySaid')} {error}</div>
        </div>
      )}
      <div>
        <h3 className="font-semibold mb-1">{t('cardImageTitle')}</h3>
        <p className="text-xs text-ink-muted mb-3">{t('cardImageHint')}</p>
        {loading ? (
          <p className="text-sm text-ink-muted">{t('loading')}</p>
        ) : visible.length === 0 ? (
          <p className="text-sm text-ink-muted">{t('noImages')}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {visible.map((img) => {
              const isSelected = selectedUrl === img.url;
              return (
                <button
                  type="button"
                  key={img.url}
                  onClick={() => onSelect(img.url)}
                  className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-canvas transition-all ${
                    isSelected ? 'border-accent ring-2 ring-accent/30' : 'border-border hover:border-ink/40'
                  }`}
                >
                  <img
                    src={img.url}
                    alt=""
                    loading="lazy"
                    onError={() => setBroken((prev) => new Set(prev).add(img.url))}
                    className="w-full h-full object-cover"
                  />
                  {isSelected && (
                    <span className="absolute top-2 start-2 rounded-full bg-accent text-white text-xs font-medium px-2 py-0.5">
                      ★ {t('cardImage')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
