'use client';

import Link from 'next/link';
import { Reveal } from '@/components/ui/Reveal';
import type { Locale, ProjectMeta } from '@/lib/portfolio/types';

/** Masonry layout: images keep their own proportions and float in as you scroll. */
export function IllustrationGrid({
  projects,
  locale,
}: {
  projects: ProjectMeta[];
  locale: Locale;
}) {
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 md:gap-7 [column-fill:_balance]">
      {projects.map((p, i) => (
        <div key={p.slug} className="mb-5 md:mb-7 break-inside-avoid">
          <Reveal delay={(i % 3) * 90}>
            <Link
              href={`/${locale}/portfolio/${p.slug}`}
              className="group relative block overflow-hidden rounded-md border border-border bg-surface"
            >
              {p.image && (
                <img
                  src={p.image}
                  alt={p.title[locale]}
                  loading={i < 3 ? 'eager' : 'lazy'}
                  className="block w-full h-auto transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 md:p-5">
                <h3
                  className={`text-2xl md:text-3xl tracking-tight text-white translate-y-2 group-hover:translate-y-0 transition-transform duration-300 ${
                    p.title[locale].match(/[֐-׿]/) ? 'font-display-he' : 'font-display'
                  }`}
                >
                  {p.title[locale]}
                </h3>
              </div>
            </Link>
          </Reveal>
        </div>
      ))}
    </div>
  );
}
