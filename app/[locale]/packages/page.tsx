import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackagesContent } from "@/components/pages/PackagesContent";
import { isLocale, type Locale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return locale === "ar"
    ? { title: "باقات PTS وCoins", description: "استكشف باقات PTS وCoins في Some1sJourney." }
    : { title: "PTS and Coins Packages", description: "Explore PTS and Coins package references for Some1sJourney." };
}

export default async function PackagesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PackagesContent locale={locale as Locale} />;
}
