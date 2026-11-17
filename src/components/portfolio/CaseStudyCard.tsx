'use client';

import Link from 'next/link';
import { useRef } from 'react';
import type { Locale, ProjectMeta } from '@/lib/portfolio/types';

/** One-line proof point: the award if there is one, otherwise the first headline number. */
function proofPoint(p: ProjectMeta, locale: Locale): string {
  const award = p.award?.[locale];
  if (award) return award;
  const stat = (p.stats || []).find((s) => s.value && s.value.trim() !== '');
  if (stat) return `${stat.value} ${stat.label?.[locale] ?? ''}`.trim();
  return '';
}

export function CaseStudyCard({ project: p, locale }: { project: ProjectMeta; locale: Locale }) {
  const imgRef = useRef<HTMLImageElement>(null);
  const isRtl = locale === 'he';
  // Discipline line: the tags shown on the case study page ("Branding · Pin design ..."), else the role.
  const tagLine = (p.tags?.[locale] || '').split(',').map((s) => s.trim()).filter(Boolean).join(' · ');
  const role = tagLine || p.role?.[locale];
  const proof = proofPoint(p, locale);

  // Hover: the image drifts a little against the cursor, like looking through a window.
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const img = imgRef.current;
    if (!img) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    img.style.transform = `scale(1.08) translate(${-dx * 22}px, ${-dy * 22}px)`;
  };
  const onLeave = () => {
    if (imgRef.current) imgRef.current.style.transform = '';
  };

  return (
    <Link
      href={`/${locale}/portfolio/${p.slug}`}
      className="group flex flex-col gap-3.5 text-ink no-underline"
    >
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-md bg-surface"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      >
        {p.image && (
          <img
            ref={imgRef}
            src={p.image}
            alt={p.title[locale]}
            className="w-full h-full object-cover transition-transform duration-300 ease-out"
          />
        )}
        {/* Revealed on hover (desktop). On touch screens the same info shows under the title. */}
        {(role || proof) && (
          <div
            className="absolute inset-x-0 bottom-0 p-5 pt-16 bg-gradient-to-t from-black/75 to-transparent text-white translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:none)]:hidden"
            dir={isRtl ? 'rtl' : 'ltr'}
          >
            {role && <p className="m-0 text-sm tracking-wide">{role}</p>}
            {proof && <p className="m-0 mt-1 text-sm font-bold">{proof}</p>}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="text-2xl md:text-[26px] font-extrabold tracking-tight m-0 group-hover:text-accent transition-colors">
          {p.title[locale]}
        </h3>
        {proof && (
          <span className="hidden [@media(hover:none)]:inline-block text-[13px] font-bold text-accent border-[1.5px] border-accent rounded-full px-3 py-1">
            {proof}
          </span>
        )}
      </div>
      {p.subtitle?.[locale] && (
        <p className="-mt-1 text-base text-ink-secondary m-0">{p.subtitle[locale]}</p>
      )}
      {role && (
        <p className="-mt-1 hidden [@media(hover:none)]:block text-sm text-ink-muted m-0">{role}</p>
      )}
    </Link>
  );
}
