import { getTranslations } from "next-intl/server";
import type { Locale } from "@/lib/portfolio/types";
import { alternatesFor, openGraphFor } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const title =
    locale === "he"
      ? "על שחר מוסקוביץ | מעצבת גרפית ומאיירת"
      : "About Shachar Moskovich | Graphic Designer & Illustrator";
  const description =
    locale === "he"
      ? "שחר מוסקוביץ, מעצבת גרפית ומאיירת עם רקע במחקר מדעי המוח באוניברסיטה העברית. מיתוג, איור, קונספט ואיור חי באירועים."
      : "Shachar Moskovich is a graphic designer and illustrator with a background in neuroscience research at the Hebrew University. Branding, illustration, concept design and live event illustration.";
  return {
    title: { absolute: title },
    description,
    alternates: alternatesFor(locale, "/about"),
    openGraph: openGraphFor(locale, "/about", title, description),
  };
}

// Animated self-portrait, hosted on Cloudinary.
const ABOUT_VIDEO = "https://res.cloudinary.com/dwhfkwjxo/video/upload/v1793199701/Untitled_Artwork_2_rn2vzt.mp4";

const BIO: Record<"he" | "en", string[]> = {
  he: [
    "פתרון חידות איז מיי פאשן: החל ממחקר אקדמי בתחום מדעי המוח החישוביים, דרך בנייה והובלה של קורס מתמטי לתלמידי תואר ראשון, ועד לעיצוב, מיתוג וקריאייטיב.",
    "פתוחה לעבודות מיתוג ועיצוב, הזמנות איורים אישיים, וכן איור חי באירועים.",
  ],
  en: [
    "Puzzle solving is my passion: from academic research in computational neuroscience, through building and leading a math course for undergraduate students, to design, branding, and creative.",
    "Open to brand and graphic design commissions, and custom illustrations.",
  ],
};

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "portfolio" });
  const isRtl = locale === "he";
  const bio = isRtl ? BIO.he : BIO.en;

  return (
    <main className="bg-canvas text-ink min-h-screen" dir={isRtl ? "rtl" : "ltr"}>
      <section className="max-w-site mx-auto px-5 md:px-10 pt-24 md:pt-32 pb-14 md:pb-20">
        {/* Video and text sit side by side as one centered group.
            On phones they stack, video on top. */}
        <div className="flex flex-col md:flex-row items-center md:justify-center gap-10 md:gap-14">
          {/* overflow-hidden + a 2% scale trim the thin line browsers draw at the video's edge. */}
          <div className="w-60 md:w-80 shrink-0 aspect-square overflow-hidden">
            <video
              src={ABOUT_VIDEO}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Shachar"
              className="block w-full h-full object-cover scale-[1.02]"
            />
          </div>

          <div className="w-full max-w-2xl min-w-0">
            <p className="text-xs tracking-[0.22em] uppercase text-ink-secondary">
              {t("aboutEyebrow")}
            </p>
            <h1
              className={`mt-5 font-display text-5xl md:text-7xl leading-[0.95] tracking-tight ${
                isRtl ? "font-display-he" : ""
              }`}
            >
              {t("aboutTitle")}
            </h1>
            <div
              className={`mt-8 space-y-4 text-lg leading-relaxed ${
                isRtl ? "font-body-he" : "font-body"
              }`}
            >
              {bio.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-site mx-auto px-5 md:px-10 pb-24 md:pb-32 border-t border-border pt-16">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-ink-muted mb-3">
              {t("skillTools")}
            </p>
            <p className="text-sm leading-relaxed">Adobe Illustrator, Procreate, Figma, Canva</p>
          </div>
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-ink-muted mb-3">
              {t("skillLanguages")}
            </p>
            <p className="text-sm leading-relaxed">{t("skillLanguagesVal")}</p>
          </div>
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-ink-muted mb-3">
              {t("skillBackground")}
            </p>
            <p className="text-sm leading-relaxed">{t("skillBackgroundVal")}</p>
          </div>
          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-ink-muted mb-3">
              {t("skillShown")}
            </p>
            <p className="text-sm leading-relaxed">{t("skillShownVal")}</p>
          </div>
        </div>
      </section>
    </main>
  );
}