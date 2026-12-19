import type { SupabaseClient } from "@supabase/supabase-js";
import type { Locale } from "@/lib/i18n";
import { getNftNumericId } from "@/lib/cardImageUrl";
import {
  buildProfileCardStat,
  fetchOwnedProfileCards,
} from "@/lib/supabase/fetch-profile-cards";
import { cleanAvatarUrl, getAvatarCards } from "@/lib/supabase/profile-avatar-cards";
import { resolveProfileLevel } from "@/lib/profile-player-level";
import { getSupabase } from "@/lib/supabase";
import type { MemoryHighlight, UserProfile } from "@/lib/user-profile";

type ProfileRow = {
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url?: string | null;
};

type IdentityCardRow = {
  nft_card_id: string;
  card_name_ar: string;
  card_name_en: string;
  card_description_ar: string;
  card_description_en: string;
  destiny_name_ar: string;
  destiny_name_en: string;
  stage_at_creation: string;
};

type UserStatsRow = {
  total_points: number | null;
  xp: number | null;
};

type ViewerTeam = {
  id: string;
  card_id: string;
  library_image_url: string | null;
  library_name_ar: string | null;
  library_name_en: string | null;
  card_name_ar: string | null;
  card_name_en: string | null;
  custom_name: string | null;
  member_count: number | null;
  my_role: "leader" | "member";
  is_identity_team: boolean | null;
};

type MemoryRow = {
  id: string;
  note: string;
  created_at: string;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

function resolveDisplayName(profile: ProfileRow): string {
  return (
    profile.display_name?.trim() ||
    profile.username?.trim() ||
    "Traveler"
  );
}

function pickLocalized(
  locale: Locale,
  enKey: "card_name_en" | "card_description_en" | "destiny_name_en",
  arKey: "card_name_ar" | "card_description_ar" | "destiny_name_ar",
  row: Record<string, string | null | undefined>,
): string {
  const arValue = row[arKey];
  const enValue = row[enKey];
  if (locale === "ar") {
    return (arValue ?? enValue ?? "").toString();
  }
  return (enValue ?? arValue ?? "").toString();
}

function mapMemories(rows: MemoryRow[]): MemoryHighlight[] {
  return rows.map((row) => {
    const trimmed = row.note.trim();
    const [firstLine, ...rest] = trimmed.split("\n");
    const title = firstLine?.slice(0, 80) || "Memory";
    const description = rest.join("\n").trim() || trimmed;

    return {
      id: row.id,
      title,
      description,
      earnedAt: row.created_at.slice(0, 10),
    };
  });
}

export async function fetchProfileFromSupabase(
  userId: string,
  locale: Locale = "en",
  sessionClient?: SupabaseClient,
): Promise<UserProfile | null> {
  const supabase = sessionClient ?? getSupabase();
  if (!supabase || !isUuid(userId)) return null;

  const profiles = supabase.from("profiles");
  const { data: profileRow, error: profileError } = sessionClient
    ? await profiles.select("user_id, username, display_name, avatar_url").eq("user_id", userId).maybeSingle()
    : await profiles.select("user_id, username, display_name").eq("user_id", userId).maybeSingle();

  if (profileError || !profileRow) return null;

  const profile = profileRow as ProfileRow;

  const [
    { data: identityRow },
    { data: statsRow },
    { data: viewerTeams, error: teamError },
    { data: staffBadge },
    { data: memoryRows },
    seasonKeyResult,
  ] = await Promise.all([
    supabase
      .from("user_identity_cards")
      .select(
        "nft_card_id, card_name_ar, card_name_en, card_description_ar, card_description_en, destiny_name_ar, destiny_name_en, stage_at_creation",
      )
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("user_stats")
      .select("total_points, xp")
      .eq("user_id", userId)
      .maybeSingle(),
    sessionClient
      ? sessionClient.rpc("get_my_teams")
      : Promise.resolve({ data: null, error: null }),
    supabase.rpc("get_public_staff_badge", { p_user_id: userId }),
    supabase
      .from("card_memories")
      .select("id, note, created_at")
      .eq("author_id", userId)
      .order("created_at", { ascending: false })
      .limit(12),
    supabase.rpc("get_current_season_key"),
  ]);

  const identity = identityRow as IdentityCardRow | null;
  const stats = statsRow as UserStatsRow | null;
  const teams: ViewerTeam[] = Array.isArray(viewerTeams) ? viewerTeams : [];
  const team = teams.find((row) => row.is_identity_team === true)
    ?? teams.find((row) => row.my_role === "leader") ?? teams[0];
  const memories = (memoryRows ?? []) as MemoryRow[];

  const identityCardId = identity?.nft_card_id?.trim() ?? null;

  const cardName = identity
    ? pickLocalized(locale, "card_name_en", "card_name_ar", identity)
    : locale === "ar"
      ? "هوية قيد الاكتشاف"
      : "Identity Pending";
  const cardArchetype = identity
    ? pickLocalized(locale, "card_description_en", "card_description_ar", identity)
    : locale === "ar"
      ? "لم يُكشف بعد"
      : "Not yet revealed";
  const destinyRole = identity
    ? pickLocalized(locale, "destiny_name_en", "destiny_name_ar", identity)
    : locale === "ar"
      ? "عضو"
      : "Member";

  const [identityCardStat, ownedCards, avatarCards] = await Promise.all([
    identityCardId
      ? buildProfileCardStat(supabase, identityCardId, locale, {
          fallbackName: cardName,
          fallbackRole: destinyRole,
          isIdentity: true,
        })
      : Promise.resolve(null),
    fetchOwnedProfileCards(supabase, userId, locale, identityCardId, 5),
    sessionClient ? getAvatarCards(sessionClient, userId, locale, teams) : Promise.resolve([]),
  ]);

  const seasonKey =
    typeof seasonKeyResult.data === "string" && seasonKeyResult.data.trim()
      ? seasonKeyResult.data
      : "Season One";

  const power = identityCardStat?.power ?? 0;
  const defend = identityCardStat?.defend ?? 0;

  return {
    id: profile.user_id,
    name: resolveDisplayName(profile),
    avatarUrl: cleanAvatarUrl(profile.avatar_url) ?? avatarCards[0]?.imageUrl ?? null,
    avatarCards,
    identityCard: identityCardId ? {
      id: getNftNumericId(identityCardId),
      cardId: identityCardId ?? "",
      name: identityCardStat?.name ?? cardName,
      imageUrl: identityCardStat?.imageUrl ?? "/images/card-back.png",
      archetype: cardArchetype,
      power,
      defend,
      attack: power,
      rarity: identityCardStat?.rarity ?? "identity",
      role: destinyRole,
      tags: identityCardStat?.tags ?? [],
    } : null,
    tribe: team ? {
      id: team.id,
      name: team.custom_name?.trim() || pickLocalized(locale, "card_name_en", "card_name_ar", { card_name_ar: team.card_name_ar, card_name_en: team.card_name_en }),
      role: team.my_role,
      memberCount: team.member_count,
    } : null,
    teamStatus: !sessionClient ? "private" : teamError ? "unavailable" : team ? "found" : "empty",
    pts: stats?.total_points ?? null,
    level: resolveProfileLevel(stats?.xp, staffBadge),
    season: {
      name: seasonKey,
      stage: identity?.stage_at_creation ?? null,
    },
    memories: mapMemories(memories),
    ownedCards:
      ownedCards.length > 0
        ? ownedCards
        : identityCardStat
          ? [identityCardStat]
          : [],
  };
}
