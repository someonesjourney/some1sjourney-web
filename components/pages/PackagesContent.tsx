import { ContentPageLayout } from "@/components/ui/ContentPageLayout";
import type { Locale } from "@/lib/i18n";

const tiers = [
  { usd: 4, pts: 100, coins: 10_000, labelAr: "البداية", labelEn: "Starter" },
  { usd: 20, pts: 500, coins: 50_000, labelAr: "الرحلة", labelEn: "Journey", featured: true },
  { usd: 40, pts: 1_000, coins: 100_000, labelAr: "التوسّع", labelEn: "Expansion" },
] as const;

type CurrencyKey = "pts" | "coins";

export function PackagesContent({
  locale,
  focus,
}: {
  locale: Locale;
  focus?: CurrencyKey | null;
}) {
  const isArabic = locale === "ar";
  const numberLocale = isArabic ? "ar-EG" : "en-US";
  const sections = (
    [
      {
        key: "pts" as const,
        title: isArabic ? "باقات PTS" : "PTS",
        description: isArabic
          ? "لكروت المكتبة والمساهمات. لا تتحول إلى Coins."
          : "Library cards and contributions. They do not convert to Coins.",
        unit: "PTS",
        amount: (tier: (typeof tiers)[number]) => tier.pts.toLocaleString(numberLocale),
      },
      {
        key: "coins" as const,
        title: isArabic ? "باقات Coins" : "Coins",
        description: isArabic
          ? "عملة اللعب. لا تتحول إلى PTS."
          : "Play currency. It does not convert to PTS.",
        unit: "Coins",
        amount: (tier: (typeof tiers)[number]) => tier.coins.toLocaleString(numberLocale),
      },
    ] satisfies Array<{
      key: CurrencyKey;
      title: string;
      description: string;
      unit: string;
      amount: (tier: (typeof tiers)[number]) => string;
    }>
  ).filter((section) => !focus || section.key === focus);

  return (
    <ContentPageLayout
      size="wide"
      label={isArabic ? "الباقات" : "Packages"}
      title={isArabic ? "اختر رصيدك" : "Choose a balance"}
      description={
        isArabic
          ? "ثلاث خانات، جنب بعض. الأسعار مرجعية إلى أن يفتح الدفع."
          : "Three packs, side by side. Prices stay a reference until checkout opens."
      }
    >
      <div className="space-y-10">
        {sections.map((section) => (
          <section key={section.key}>
            <h2 className="text-lg font-semibold text-foreground">{section.title}</h2>
            <p className="mt-1 max-w-xl text-sm text-muted">{section.description}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
              {tiers.map((tier) => {
                const featured = "featured" in tier && tier.featured;
                return (
                  <article
                    key={tier.usd}
                    className={`flex min-h-36 flex-col items-center justify-center rounded-2xl border px-2 py-4 text-center sm:min-h-44 sm:px-4 ${
                      featured
                        ? "border-[var(--border-gold)] bg-gold/10"
                        : "border-border bg-surface/40"
                    }`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted sm:text-xs">
                      {isArabic ? tier.labelAr : tier.labelEn}
                    </p>
                    <p className="mt-2 text-xl font-semibold tracking-tight text-foreground sm:text-3xl">
                      {section.amount(tier)}
                    </p>
                    <p className="text-[11px] text-muted sm:text-xs">{section.unit}</p>
                    <p className="mt-3 text-sm font-semibold text-gold sm:text-base">
                      ${tier.usd.toLocaleString(numberLocale)}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-8 text-xs leading-relaxed text-muted">
        {isArabic
          ? "100 PTS أو 10,000 Coins = 4 دولارات. الصفحة لا تخصم ولا تضيف رصيدًا قبل دفع موثّق وفق قواعد Apple وGoogle."
          : "100 PTS or 10,000 Coins = USD 4. This page does not charge or credit a balance before a verified payment under Apple and Google rules."}
      </p>
    </ContentPageLayout>
  );
}
