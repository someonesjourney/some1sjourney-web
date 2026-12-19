import type { Locale } from "./i18n";
import { createClient } from "./supabase/server";
import { isUuid } from "./supabase/fetch-public-profile";
import { fetchUserProfile, getUserProfile } from "./user-profile";

/** Only attach the request session when the authenticated viewer owns this profile. */
export async function getProfileForViewer(userId: string, locale: Locale) {
  const normalized = userId.trim().toLowerCase();
  if (!isUuid(normalized)) return getUserProfile(normalized, locale);
  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (user?.id !== normalized) return getUserProfile(normalized, locale);
  return fetchUserProfile(normalized, locale, client);
}
