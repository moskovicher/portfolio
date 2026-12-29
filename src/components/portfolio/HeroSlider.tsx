"use client";

import { useState } from "react";
import Link from "next/link";

import type { Locale, ProjectMeta } from "@/lib/portfolio/types";

export default function HeroSlider({
  projects,
  locale,
}: {
  projects: ProjectMeta[];
  locale: Locale;
}) {
  const withImage = projects.filter((p) => p.image);
  const [activeSlug, setActiveSlug] = useState<string | undefined>(
    withImage[0]?.slug
  );
  const active =
    withImage.find((p) => p.slug === activeSlug) ?? withImage[0];

  if (!active) return null;

  return (
    <div>
      <Link
        href={`/${locale}/portfolio/${active.slug}`}
        className="block relative aspect-[4/3] md:aspect-[16/9] overflow-hidden rounded-md bg-surface no-underline"
      >
        {withImage.map((p) => (
          <img
            key={p.slug}
            src={p.image}
            alt={p.title[locale]}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              p.slug === active.slug ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        <div className="absolute inset-x-0 bottom-0 p-5 md:p-8 bg-gradient-to-t from-black/60 to-transparent">
          <h3 className="text-white text-3xl md:text-5xl font-extrabold tracking-tight m-0">
            {active.title[locale]}
          </h3>

          {active.subtitle?.[locale] && (
            <p className="text-white/90 text-base md:text-lg m-0 mt-2">
              {active.subtitle[locale]}
            </p>
          )}

          {active.award?.[locale] && (
            <span className="inline-block mt-3 text-[13px] font-bold text-white border-[1.5px] border-white rounded-full px-3 py-1">
              {active.award[locale]}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-wrap gap-x-6 gap-y-2 mt-5">
        {withImage.map((p) => (
          <button
            key={p.slug}
            type="button"
            onMouseEnter={() => setActiveSlug(p.slug)}
            onFocus={() => setActiveSlug(p.slug)}
            onClick={() => setActiveSlug(p.slug)}
            className={`bg-transparent border-0 cursor-pointer p-0 text-lg md:text-xl font-bold transition-colors ${
              p.slug === active.slug
                ? "text-accent underline underline-offset-4"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            {p.title[locale]}
          </button>
        ))}
      </div>
    </div>
  );
}
