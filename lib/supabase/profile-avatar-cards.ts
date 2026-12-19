import type { SupabaseClient } from "@supabase/supabase-js";
import { CARD_BACK_FALLBACK, getNftImageUrl, isAllowedImageUrl } from "@/lib/cardImageUrl";
import { filterProfileMyCharacterCards } from "@/lib/profile-my-cards";

export type AvatarCard = { id: string; name: string; imageUrl: string; source: "owned" | "team" };
type CardTeam = {
  card_id: string;
  library_image_url: string | null;
  library_name_ar: string | null;
  library_name_en: string | null;
};

export function cleanAvatarUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const url = value.trim();
  if (!url || url === CARD_BACK_FALLBACK || /[\\\u0000-\u0020]/.test(url)) return null;
  return isAllowedImageUrl(url) ? url : null;
}

export async function getAvatarCards(
  client: SupabaseClient, userId: string, locale: "en" | "ar",
  knownTeams?: CardTeam[],
): Promise<AvatarCard[]> {
  const [{ data: collected }, { data: teams }] = await Promise.all([
    client.from("user_collected_cards").select("card_id,source").eq("user_id", userId)
      .order("acquired_at", { ascending: false }).limit(1000),
    knownTeams !== undefined ? Promise.resolve({ data: knownTeams }) : client.rpc("get_my_teams"),
  ]);
  const ownedRows = collected ?? [];
  const sources = Object.fromEntries(ownedRows.map(row => [row.card_id, row.source ?? ""]));
  const owned = new Set(filterProfileMyCharacterCards(ownedRows.map(row => row.card_id), sources));
  const teamRows: CardTeam[] = Array.isArray(teams) ? teams : [];
  const teamsById = new Map(teamRows.map(row => [row.card_id, row]));
  const ids = [...new Set([...ownedRows.map(row => row.card_id).filter(id => owned.has(id)), ...teamsById.keys()])]
    .filter(id => /^nft_\d+$/.test(id));
  const batches = Array.from({ length: Math.ceil(ids.length / 60) }, (_, n) => ids.slice(n * 60, n * 60 + 60));
  const catalog = (await Promise.all(batches.map(batch => client.from("master_cards")
    .select("card_id,name_ar,name_en,image_url").eq("is_active", true).in("card_id", batch))))
    .flatMap(result => result.data ?? []);
  const rows = new Map(catalog.map(card => [card.card_id, card]));
  return ids.flatMap((id): AvatarCard[] => {
    const card = rows.get(id);
    if (!card) return [];
    const team = teamsById.get(id);
    const imageUrl = cleanAvatarUrl(card.image_url) ?? cleanAvatarUrl(team?.library_image_url) ?? cleanAvatarUrl(getNftImageUrl(id));
    if (!imageUrl) return [];
    const name = (locale === "ar" ? card.name_ar || card.name_en : card.name_en || card.name_ar) || id;
    return [{ id, name, imageUrl, source: owned.has(id) ? "owned" : "team" }];
  });
}
