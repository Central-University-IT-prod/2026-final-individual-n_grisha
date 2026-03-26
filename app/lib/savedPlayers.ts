import type { Player } from "@/types/player";

const SAVED_PLAYERS_KEY = "saved-players";

export function getSavedPlayers(): Player[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SAVED_PLAYERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function samePlayer(a: Player, b: Player): boolean {
  return a.id === b.id;
}

export function isPlayerSaved(player: Player): boolean {
  const saved = getSavedPlayers();
  return saved.some((s) => samePlayer(s, player));
}

export function addSavedPlayer(player: Player): void {
  const saved = getSavedPlayers();
  if (saved.some((s) => samePlayer(s, player))) return;
  localStorage.setItem(SAVED_PLAYERS_KEY, JSON.stringify([...saved, player]));
}

export function removeSavedPlayer(playerId: string): void {
  const saved = getSavedPlayers();
  const filtered = saved.filter((s) => s.id !== playerId);
  localStorage.setItem(SAVED_PLAYERS_KEY, JSON.stringify(filtered));
}

export function updateSavedPlayer(player: Player): void {
  const saved = getSavedPlayers();
  const idx = saved.findIndex((s) => s.id === player.id);
  if (idx === -1) return;
  const updated = [...saved];
  updated[idx] = {
    ...updated[idx],
    hat: player.hat,
    borderColor: player.borderColor,
    backgroundColor: player.backgroundColor,
    coins: player.coins,
    purchasedItems: player.purchasedItems ?? [],
  };
  localStorage.setItem(SAVED_PLAYERS_KEY, JSON.stringify(updated));
}

export function updateSavedPlayersCoins(players: Player[]): void {
  const saved = getSavedPlayers();
  const coinsByPlayerId = new Map(players.map((p) => [p.id, p.coins ?? 0]));
  const updated = saved.map((s) => {
    const earned = coinsByPlayerId.get(s.id) ?? 0;
    return earned > 0 ? { ...s, coins: (s.coins ?? 0) + earned } : s;
  });
  localStorage.setItem(SAVED_PLAYERS_KEY, JSON.stringify(updated));
}
