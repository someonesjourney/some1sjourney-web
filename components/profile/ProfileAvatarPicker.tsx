"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { saveCardAvatar, type AvatarActionState } from "@/app/profile-actions/avatar";
import type { AvatarCard } from "@/lib/supabase/profile-avatar-cards";
import type { SiteContent } from "@/lib/i18n";

export function ProfileAvatarPicker({
  avatarUrl, options, labels, name,
}: {
  avatarUrl: string | null;
  options: AvatarCard[];
  labels: SiteContent["profile"]["avatar"];
  name: string;
}) {
  const [state, action, busy] = useActionState(saveCardAvatar, "idle" as AvatarActionState);
  const [chosen, setChosen] = useState("");
  const selected = options.find(card => card.id === chosen);
  return (
    <div className="mt-3">
      <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface text-2xl font-bold text-gold">
        {avatarUrl ? <Image src={avatarUrl} alt={labels.title} fill sizes="80px" unoptimized className="object-cover object-[center_30%]" />
          : <span role="img" aria-label={labels.title}>{Array.from(name.trim())[0]?.toUpperCase() ?? "•"}</span>}
      </div>
      {options.length > 0 && <details className="mt-3 max-w-sm">
        <summary className="cursor-pointer text-sm font-medium text-gold">{labels.choose}</summary>
        <form action={action} className="mt-2 space-y-2">
          <label htmlFor="profile-avatar-card" className="block text-sm text-muted">{labels.card}</label>
          <select id="profile-avatar-card" name="cardId" value={chosen} onChange={event => setChosen(event.target.value)}
            className="w-full rounded-md border border-border bg-surface p-2 text-sm text-foreground" required>
            <option value="" disabled>{labels.placeholder}</option>
            {options.map(card => <option key={card.id} value={card.id}>{card.name} ({labels[card.source]})</option>)}
          </select>
          {selected && <div className="relative size-12 overflow-hidden rounded-full border border-border">
            <Image src={selected.imageUrl} alt={selected.name} fill sizes="48px" unoptimized className="object-cover object-[center_30%]" />
          </div>}
          <button type="submit" disabled={busy || !chosen} className="rounded-md border border-border px-3 py-2 text-sm disabled:opacity-50">
            {busy ? labels.saving : labels.save}
          </button>
          {state !== "idle" && <p role="status" className="text-sm text-muted">{state === "saved" ? labels.saved : labels.error}</p>}
        </form>
      </details>}
    </div>
  );
}
