// Mirrors the Expo questsSystem XP ladder and playerLevelDisplay staff rule.
// Keep these thresholds aligned with services/questsSystem.ts in the app repository.
export const PLAYER_LEVEL_XP = [
  0, 100, 250, 450, 700, 1000, 1350, 1750, 2200, 2700,
  3250, 3850, 4500, 5200, 5950, 6750, 7600, 8500, 9450, 10450,
  11500, 12600, 13750, 14950, 16200, 17500, 18850, 20250, 21700, 23200,
  24750, 26350, 28000, 29700, 31450, 33250, 35100, 37000, 38950, 40950,
  43000, 45100, 47250, 49450, 51700, 54000, 56350, 58750, 61200, 63700,
] as const;

export function resolveProfileLevel(xp: number | null | undefined, staffBadge: unknown) {
  if (typeof staffBadge === "object" && staffBadge !== null &&
      "verified" in staffBadge && staffBadge.verified === true) {
    return PLAYER_LEVEL_XP.length;
  }
  if (typeof xp !== "number" || !Number.isFinite(xp)) return null;
  for (let i = PLAYER_LEVEL_XP.length - 1; i >= 0; i--) {
    if (xp >= PLAYER_LEVEL_XP[i]) return i + 1;
  }
  return 1;
}
