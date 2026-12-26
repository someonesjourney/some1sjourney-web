import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileContent } from "@/components/pages/ProfileContent";
import { getPageMeta, isLocale, type Locale } from "@/lib/i18n";
import { buildLocaleRouteMetadata } from "@/lib/page-metadata";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getUserProfile } from "@/lib/user-profile";
import { getProfileForViewer } from "@/lib/profile-for-viewer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale: localeParam, id } = await params;
  if (!isLocale(localeParam)) return {};

  const meta = getPageMeta(localeParam, "profile");
  const result = await getUserProfile(id, localeParam);

  const locale = localeParam as Locale;
  const routePath = `/profile/${id}`;
  const base = buildLocaleRouteMetadata(locale, routePath, meta);

  if (result.status === "found") {
    return {
      ...base,
      title: `${result.profile.name} — ${meta.title}`,
      description: result.profile.identityCard?.archetype ?? meta.description,
    };
  }

  return base;
}

export default async function ProfileByIdPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: localeParam, id } = await params;
  if (!isLocale(localeParam)) notFound();

  const locale = localeParam as Locale;

  if (!isSupabaseConfigured()) {
    return (
      <ProfileContent
        userId={id}
        profile={null}
        unconfigured
      />
    );
  }

  const result = await getProfileForViewer(id, locale);

  return (
    <ProfileContent
      userId={id}
      profile={result.status === "found" ? result.profile : null}
      notFound={result.status === "not_found" || result.status === "invalid_id"}
      unconfigured={result.status === "unconfigured"}
    />
  );
}
