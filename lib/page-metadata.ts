import type { Metadata } from "next";
import { getPageMeta, SITE_URL, type Locale, type PageMetaKey } from "@/lib/i18n";

function localeAlternates(routePath: string) {
  const normalized =
    routePath === "/" || routePath === "" ? "" : routePath.startsWith("/") ? routePath : `/${routePath}`;
  return {
    canonical: (locale: Locale) => `${SITE_URL}/${locale}${normalized}`,
    languages: {
      en: `${SITE_URL}/en${normalized}`,
      ar: `${SITE_URL}/ar${normalized}`,
    },
  };
}

/** Self-referencing canonical + hreflang alternates for a locale-scoped route. */
export function buildLocalePageMetadata(
  locale: Locale,
  routePath: string,
  page: PageMetaKey,
): Metadata {
  const meta = getPageMeta(locale, page);
  const { canonical, languages } = localeAlternates(routePath);

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: canonical(locale),
      languages,
    },
  };
}

export function buildLocaleRouteMetadata(
  locale: Locale,
  routePath: string,
  meta: { title: string; description: string },
): Metadata {
  const { canonical, languages } = localeAlternates(routePath);

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: canonical(locale),
      languages,
    },
  };
}