import { getTranslations } from "next-intl/server";
import { getProjects } from "@/lib/blob-data";
import type { Locale, ProjectMeta } from "@/lib/portfolio/types";
import { IllustrationGrid } from "@/components/portfolio/IllustrationGrid";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "portfolio" });
  return { title: t("illustrationTitle") };
}

export default async function IllustrationPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "portfolio" });
  const isRtl = locale === "he";

  const allProjects: ProjectMeta[] = await getProjects();
  // Everything published that is NOT one of the main case studies.
  const projects = allProjects.filter((p) => p.isPublished && !p.caseStudy);
  const intro = t("illustrationIntro");

  return (
    <main className="bg-canvas text-ink min-h-screen" dir={isRtl ? "rtl" : "ltr"}>
      <section className="max-w-site mx-auto px-5 md:px-10 pt-10 md:pt-14 pb-8 md:pb-10">
        <h1 className={`text-4xl md:text-6xl leading-[0.95] tracking-tight ${isRtl ? "font-display-he" : "font-display"}`}>
          {t("illustrationTitle")}
        </h1>
        {intro && (
          <p className="mt-4 max-w-2xl text-base md:text-lg text-ink-secondary leading-relaxed">{intro}</p>
        )}
      </section>

      <section className="max-w-site mx-auto px-5 md:px-10 pb-24 md:pb-32">
        {projects.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-border rounded bg-surface">
            <p className="text-ink-muted text-sm tracking-wide">
              {isRtl ? "אין עדיין עבודות להצגה" : "Nothing here yet."}
            </p>
          </div>
        ) : (
          <IllustrationGrid projects={projects} locale={locale} />
        )}
      </section>
    </main>
  );
}
