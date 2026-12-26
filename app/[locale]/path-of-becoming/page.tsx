import { PublicPortal } from "@/components/portal/PublicPortal";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildLocalePageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) return {};
  return buildLocalePageMetadata(localeParam as Locale, "/path-of-becoming", "pathOfBecoming");
}

export default async function PathOfBecomingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();

  return <PublicPortal locale={localeParam as Locale} page="path-of-becoming" />;
}
