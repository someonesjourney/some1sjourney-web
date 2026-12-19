"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAvatarCards } from "@/lib/supabase/profile-avatar-cards";

export type AvatarActionState = "idle" | "saved" | "error";

export async function saveCardAvatar(_current: AvatarActionState, data: FormData): Promise<AvatarActionState> {
  const id = data.get("cardId");
  if (typeof id !== "string" || !/^nft_\d{1,10}$/.test(id)) return "error";
  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return "error";

  // Never accept an image URL or user ID from the browser. Recheck current card and team eligibility.
  const cards = await getAvatarCards(client, user.id, "en");
  const card = cards.find(candidate => candidate.id === id);
  if (!card) return "error";
  const { data: updated, error } = await client.from("profiles")
    .update({ avatar_url: card.imageUrl })
    .eq("user_id", user.id).select("user_id").maybeSingle();
  if (error || !updated) return "error";
  for (const locale of ["ar", "en"]) {
    revalidatePath(`/${locale}/profile`);
    revalidatePath(`/${locale}/profile/${user.id}`);
  }
  return "saved";
}
