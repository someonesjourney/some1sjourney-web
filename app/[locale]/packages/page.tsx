import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackagesContent } from "@/components/pages/PackagesContent";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildLocalePageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return buildLocalePageMetadata(locale as Locale, "/packages", "packages");
}

export default async function PackagesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ currency?: string }>;
}) {
  const { locale } = await params;
  const { currency } = await searchParams;
  if (!isLocale(locale)) notFound();
  const focus = currency === "pts" || currency === "coins" ? currency : null;
  return <PackagesContent locale={locale as Locale} focus={focus} />;
}
