import { ContentPageLayout } from "@/components/ui/ContentPageLayout";
import type { Locale } from "@/lib/i18n";

const tiers = [
  { usd: 4, pts: 100, coins: 10_000, labelAr: "البداية", labelEn: "Starter" },
  { usd: 20, pts: 500, coins: 50_000, labelAr: "الرحلة", labelEn: "Journey" },
  { usd: 40, pts: 1_000, coins: 100_000, labelAr: "التوسّع", labelEn: "Expansion" },
] as const;

export function PackagesContent({ locale }: { locale: Locale }) {
  const isArabic = locale === "ar";
  const currencySections = [
    {
      key: "pts",
      title: isArabic ? "باقات PTS" : "PTS Packages",
      description: isArabic
        ? "نقاط المشتريات والتداول والمساهمات. لا تتحول إلى Coins."
        : "Points for purchases, trading, and contributions. They do not convert to Coins.",
      amount: (tier: (typeof tiers)[number]) => tier.pts.toLocaleString(isArabic ? "ar-EG" : "en-US"),
      unit: "PTS",
    },
    {
      key: "coins",
      title: isArabic ? "باقات Coins" : "Coins Packages",
      description: isArabic
        ? "عملة مغلقة للمكافآت والاستخدامات داخل التطبيق. لا سحب نقديًا ولا تحويلًا إلى PTS."
        : "Closed-loop currency for rewards and in-app uses. No cash withdrawal or conversion to PTS.",
      amount: (tier: (typeof tiers)[number]) => tier.coins.toLocaleString(isArabic ? "ar-EG" : "en-US"),
      unit: "Coins",
    },
  ];

  return (
    <ContentPageLayout
      label={isArabic ? "الباقات" : "Packages"}
      title={isArabic ? "اختر رصيدك" : "Choose a balance"}
      description={
        isArabic
          ? "قائمة مرجعية لباقات PTS وCoins. الشراء الفعلي غير مفتوح حتى اكتمال ربط الدفع والتحقق من المنصة."
          : "A reference catalog for PTS and Coins packages. Purchases are not open until payment integration and platform verification are complete."
      }
    >
      <div className="mb-8 rounded-xl border border-[var(--border-gold)] bg-surface/40 p-5 text-sm leading-relaxed text-muted">
        {isArabic
          ? "الأسعار المعروضة مرجعية فقط: 100 PTS أو 10,000 Coins = 4 دولارات. لا تُنفّذ الصفحة أي عملية دفع حاليًا، ولا تُضاف أرصدة من دون تأكيد دفع موثوق."
          : "Displayed amounts are reference values only: 100 PTS or 10,000 Coins = USD 4. This page does not process payments; balances will only be added after verified payment."}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {currencySections.map((section) => (
          <section key={section.key} className="rounded-2xl border border-border bg-surface/40 p-6">
            <h2 className="text-xl font-semibold text-foreground">{section.title}</h2>
            <p className="mt-2 min-h-12 text-sm leading-relaxed text-muted">{section.description}</p>
            <div className="mt-5 space-y-3">
              {tiers.map((tier) => (
                <article key={tier.usd} className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {isArabic ? tier.labelAr : tier.labelEn}
                    </p>
                    <p className="mt-1 text-sm text-muted">{section.amount(tier)} {section.unit}</p>
                  </div>
                  <div className="text-right rtl:text-left">
                    <p className="font-semibold text-gold">${tier.usd.toLocaleString(isArabic ? "ar-EG" : "en-US")}</p>
                    <p className="text-xs text-muted">{isArabic ? "سعر مرجعي" : "Reference price"}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-8 text-xs leading-relaxed text-muted">
        {isArabic
          ? "الباقات ليست عروض بيع مفعّلة. ستظهر أزرار الشراء بعد اعتماد الباقات وإعداد الدفع الآمن وفق قواعد Apple وGoogle."
          : "These are not active sales offers. Purchase buttons will appear after package approval and secure checkout setup that follows Apple and Google rules."}
      </p>
    </ContentPageLayout>
  );
}
