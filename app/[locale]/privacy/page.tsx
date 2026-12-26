import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrivacyContent } from "@/components/pages/PrivacyContent";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildLocalePageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) return {};
  return buildLocalePageMetadata(localeParam as Locale, "/privacy", "privacy");
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();
  return <PrivacyContent locale={localeParam as Locale} />;
}
