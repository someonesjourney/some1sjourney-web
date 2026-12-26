import type { ReactNode } from "react";
import type { BackgroundScene } from "@/lib/backgrounds";
import type { Locale } from "@/lib/i18n";
import { GradientBackground } from "./GradientBackground";

type LegalPageLayoutProps = {
  title: string;
  description: string;
  children: ReactNode;
  updatedAt?: string;
  locale?: Locale;
  scene?: BackgroundScene;
};

export function LegalPageLayout({
  title,
  description,
  children,
  updatedAt = "June 2025",
  locale,
  scene = "faq",
}: LegalPageLayoutProps) {
  const updatedLabel = locale === "ar" ? "آخر تحديث:" : "Last updated:";

  return (
    <div className="relative overflow-hidden journey-native-photo">
      <GradientBackground scene={scene} />
      <article className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Legal
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-4 text-muted">{description}</p>
        <p className="mt-2 text-sm text-muted-dark">
          {updatedLabel} {updatedAt}
        </p>
        <div className="prose-legal mt-10">{children}</div>
      </article>
    </div>
  );
}
