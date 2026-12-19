import { PublicPortal } from "@/components/portal/PublicPortal";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPageMeta, isLocale, type Locale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) return {};
  const meta = getPageMeta(localeParam, "howItWorks");
  return { title: meta.title, description: meta.description };
}

export default async function HowItWorksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();

  return <PublicPortal locale={localeParam as Locale} page="how-it-works" />;
}
