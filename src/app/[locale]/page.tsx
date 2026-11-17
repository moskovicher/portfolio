import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getProjects } from "@/lib/blob-data";
import { CaseStudyCard } from "@/components/portfolio/CaseStudyCard";
import { Reveal } from "@/components/ui/Reveal";
import type { Locale, ProjectMeta } from "@/lib/portfolio/types";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "portfolio" });
  return {
    title: { absolute: locale === "he" ? "שחר מוסקוביץ | ארט דיירקשן ואיור" : "Shachar Moskovich | Art Direction & Illustration" },
    description: t("heroRole"),
  };
}

// Animated self-portrait, hosted on Cloudinary (same one as the About page).
const ABOUT_VIDEO =
  "https://res.cloudinary.com/dwhfkwjxo/video/upload/v1793199701/Untitled_Artwork_2_rn2vzt.mp4";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "portfolio" });
  const isRtl = locale === "he";
  const displayFont = isRtl ? "font-display-he" : "font-display";
  const bodyFont = isRtl ? "font-body-he" : "font-body";

  const all: ProjectMeta[] = await getProjects();
  const published = all.filter((p) => p.isPublished);
  // Same rule as the Work page: ticked case studies, or everything until some are ticked.
  const caseStudies = published.filter((p) => p.caseStudy);
  const featured = caseStudies.length > 0 ? caseStudies : published;
  const illustrations = published.filter((p) => !p.caseStudy && p.image).slice(0, 6);

  const steps = [
    { title: t("step1Title"), text: t("step1Text") },
    { title: t("step2Title"), text: t("step2Text") },
    { title: t("step3Title"), text: t("step3Text") },
    { title: t("step4Title"), text: t("step4Text") },
  ];

  const sectionHead = (title: string, linkLabel?: string, href?: string) => (
    <div className="flex items-baseline justify-between border-t-[1.5px] border-ink pt-3.5 mb-9">
      <h2 className="text-[15px] font-bold tracking-[0.12em] m-0">{title}</h2>
      {linkLabel && href && (
        <Link href={href} className="text-[15px] text-ink-secondary font-semibold hover:text-accent transition-colors">
          {linkLabel} {isRtl ? "←" : "→"}
        </Link>
      )}
    </div>
  );

  return (
    <main className="bg-canvas text-ink min-h-screen" dir={isRtl ? "rtl" : "ltr"}>
      {/* HERO: tagline, then straight into the work */}
      <section className="max-w-site mx-auto px-5 md:px-10 pt-12 md:pt-24 pb-14 md:pb-20">
        <Reveal>
          <p className={`${displayFont} text-[42px] md:text-[84px] leading-[1.1] whitespace-pre-line max-w-[16ch] md:max-w-[18ch]`}>
            {t("heroLine")}
          </p>
          <p className="mt-6 md:mt-7 text-lg text-ink-secondary font-semibold tracking-wide">
            {t("heroRole")}
          </p>
        </Reveal>
      </section>

      {/* CASE STUDIES */}
      <section className="max-w-site mx-auto px-5 md:px-10 pb-20 md:pb-28">
        {sectionHead(t("homeCaseStudiesTitle"), t("homeAllWork"), `/${locale}/portfolio`)}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16">
          {featured.slice(0, 4).map((p, i) => (
            <Reveal key={p.slug} delay={(i % 2) * 120}>
              <CaseStudyCard project={p} locale={locale} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ILLUSTRATION STRIP */}
      {illustrations.length > 0 && (
        <section className="max-w-site mx-auto px-5 md:px-10 pb-20 md:pb-28">
          {sectionHead(t("homeIllustrationTitle"), t("homeAllIllustration"), `/${locale}/illustration`)}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
            {illustrations.map((p, i) => (
              <Reveal key={p.slug} delay={i * 70}>
                <Link
                  href={`/${locale}/portfolio/${p.slug}`}
                  className="group block aspect-square overflow-hidden rounded-md bg-surface border border-border"
                >
                  <img
                    src={p.image}
                    alt={p.title[locale]}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* SHORT ABOUT */}
      <section className="max-w-site mx-auto px-5 md:px-10 pb-20 md:pb-28">
        <div className="flex flex-col md:flex-row items-center md:justify-center gap-8 md:gap-14 border-t border-border pt-14">
          <div className="w-48 md:w-64 shrink-0 aspect-square overflow-hidden">
            <video
              src={ABOUT_VIDEO}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="block w-full h-full object-cover scale-[1.02]"
            />
          </div>
          <div className="max-w-xl">
            <h2 className={`${displayFont} text-4xl md:text-5xl leading-[0.95]`}>{t("aboutTitle")}</h2>
            <p className={`mt-5 text-lg leading-relaxed ${bodyFont}`}>{t("homeAboutText")}</p>
            <Link
              href={`/${locale}/about`}
              className="mt-5 inline-block text-accent font-semibold hover:underline underline-offset-4"
            >
              {t("homeAboutLink")} {isRtl ? "←" : "→"}
            </Link>
          </div>
        </div>
      </section>

      {/* HOW I WORK */}
      <section className="max-w-site mx-auto px-5 md:px-10 pb-20 md:pb-28">
        {sectionHead(t("homeProcessTitle"))}
        <ol className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-10 list-none p-0 m-0">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="text-sm text-accent font-bold tracking-widest">0{i + 1}</span>
              <h3 className={`mt-2 text-2xl ${displayFont}`}>{s.title}</h3>
              <p className={`mt-2 text-[15px] text-ink-secondary leading-relaxed ${bodyFont}`}>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CLOSING CALL TO ACTION */}
      <section className="max-w-site mx-auto px-5 md:px-10 pb-24 md:pb-32">
        <div className="rounded-lg bg-surface border border-border px-6 py-14 md:py-20 text-center">
          <h2 className={`${displayFont} text-4xl md:text-6xl leading-[0.95]`}>{t("homeCtaTitle")}</h2>
          <p className={`mt-5 text-lg text-ink-secondary ${bodyFont}`}>{t("homeCtaText")}</p>
          <Link
            href={`/${locale}/contact`}
            className={`${displayFont} mt-8 inline-block rounded-full bg-accent text-white text-xl leading-none px-9 py-4 hover:bg-ink transition-colors`}
          >
            {t("homeCtaButton")}
          </Link>
        </div>
      </section>
    </main>
  );
}
