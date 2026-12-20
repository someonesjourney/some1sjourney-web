import { ParallaxBackground } from "@/components/ui/ParallaxBackground";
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
  const numberLocale = "en-US";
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
    <div dir={isArabic ? "rtl" : "ltr"} className="journey-portal journey-portal--packages has-photo">
      <link rel="stylesheet" href="/journey-portal/portal-css.css" />
      <ParallaxBackground scene="marketplace" priority variant="page" />
      <div className="shell page-wrap" aria-labelledby="page-title">
        <header className="page-intro simple">
          <div>
            <nav className="breadcrumbs" aria-label={isArabic ? "مسار الصفحة" : "Breadcrumbs"}>
              <a href={`/${locale}`}>{isArabic ? "الرئيسية" : "Home"}</a>
              <span aria-hidden="true">/</span>
              <a href={`/${locale}/pages`}>{isArabic ? "كل الصفحات" : "All pages"}</a>
            </nav>
            <p className="eyebrow">{isArabic ? "الباقات" : "Packages"}</p>
            <h1 id="page-title">{isArabic ? "اختر رصيدك" : "Choose a balance"}</h1>
            <p>{isArabic ? "قارن الباقات. الدفع مش متاح دلوقتي." : "Compare packs. Checkout is not currently available."}</p>
          </div>
        </header>
        <div className="package-ledgers" style={focus ? {gridTemplateColumns: "minmax(0,1fr)"} : undefined}>
          {sections.map((section) => (
            <section key={section.key} className={`package-ledger ${section.key}`}>
              <h2><img src={`/journey-portal/icons/journey-${section.key}.svg`} width={32} height={32} className={section.key === "pts" ? "pts-icon" : "coin-icon"} alt="" /><bdi dir="ltr">{section.unit}</bdi></h2>
              <p>{section.description}</p>
              <ul>{tiers.map((tier) => (
                <li key={tier.usd} className="pack-row">
                  <span>{isArabic ? tier.labelAr : tier.labelEn}</span>
                  <bdi dir="ltr" className="amount">{section.amount(tier)}</bdi>
                  <bdi dir="ltr" className="price">${tier.usd.toLocaleString(numberLocale)}</bdi>
                </li>
              ))}</ul>
            </section>
          ))}
        </div>
        <p className="pack-availability">{isArabic
          ? "الأسعار بالدولار الأمريكي وللمقارنة فقط. الصفحة لا تخصم ولا تضيف رصيدًا."
          : "Prices are in US dollars for reference. This page does not charge or credit a balance."}</p>
      </div>
    </div>
  );
}
