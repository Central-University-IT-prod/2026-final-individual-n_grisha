import { useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import type { Player } from "@/types/player";

const CAT_IN_BAG_MAX_BET_KEY = "catInBagMaxBetCorrect";
const PLAYER_MISTAKES_KEY = "playerMistakes";
const SCROLL_DURATION = 25;

function getStoredCounts(key: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function Credits() {
  const { t } = useTranslation();

  const lines = useMemo(() => {
    const players: Player[] = (() => {
      try {
        const raw = localStorage.getItem("players");
        if (!raw) return [];
        const p = JSON.parse(raw);
        return Array.isArray(p) ? p : [];
      } catch {
        return [];
      }
    })();

    const sorted = [...players].sort((a, b) => b.score - a.score);
    const mistakes = getStoredCounts(PLAYER_MISTAKES_KEY);
    const vaBankCounts = getStoredCounts(CAT_IN_BAG_MAX_BET_KEY);

    const result: { type: "title" | "subtitle" | "name" | "stat"; text: string }[] = [];

    result.push({ type: "title", text: t("credits.title") });
    result.push({ type: "subtitle", text: "" });

    if (sorted.length > 0) {
      if (sorted[0]) result.push({ type: "subtitle", text: t("credits.winner") });
      if (sorted[0]) result.push({ type: "name", text: `${sorted[0].name} — ${sorted[0].score} pts` });
      result.push({ type: "subtitle", text: "" });
      if (sorted[1]) result.push({ type: "subtitle", text: t("credits.runnerUp") });
      if (sorted[1]) result.push({ type: "name", text: `${sorted[1].name} — ${sorted[1].score} pts` });
      result.push({ type: "subtitle", text: "" });
      if (sorted[2]) result.push({ type: "subtitle", text: t("credits.thirdPlace") });
      if (sorted[2]) result.push({ type: "name", text: `${sorted[2].name} — ${sorted[2].score} pts` });
      result.push({ type: "subtitle", text: "" });
    }

    const mostMistakesPlayer = players.reduce<Player | null>((acc, p) => {
      const count = mistakes[p.id] ?? 0;
      if (!acc || (mistakes[acc.id] ?? 0) < count) return p;
      return acc;
    }, null);
    if (mostMistakesPlayer && (mistakes[mostMistakesPlayer.id] ?? 0) > 0) {
      result.push({
        type: "stat",
        text: `${t("credits.mostMistakes")} — ${mostMistakesPlayer.name} (${mistakes[mostMistakesPlayer.id]})`,
      });
      result.push({ type: "subtitle", text: "" });
    }

    const vaBankPlayer = players.reduce<Player | null>((acc, p) => {
      const count = vaBankCounts[p.id] ?? 0;
      if (!acc || (vaBankCounts[acc.id] ?? 0) < count) return p;
      return acc;
    }, null);
    if (vaBankPlayer && (vaBankCounts[vaBankPlayer.id] ?? 0) > 0) {
      result.push({
        type: "stat",
        text: `${t("credits.vaBankMaster")} — ${vaBankPlayer.name} (${vaBankCounts[vaBankPlayer.id]}×)`,
      });
      result.push({ type: "subtitle", text: "" });
    }

    if (sorted.length > 0 && sorted[sorted.length - 1]) {
      result.push({ type: "stat", text: `${t("credits.participationAward")} — ${sorted[sorted.length - 1].name}` });
      result.push({ type: "subtitle", text: "" });
    }

    result.push({ type: "title", text: t("credits.thanks") });
    for (let i = 0; i < 8; i++) result.push({ type: "subtitle", text: "" });

    return result;
  }, [t]);

  return (
    <div className="flex min-h-48 flex-col items-center justify-end overflow-hidden rounded-lg border border-(--game-accent)/20 bg-black/20">
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: "-100%" }}
        transition={{ duration: SCROLL_DURATION, ease: "linear" }}
        className="w-full shrink-0 space-y-1 py-4 text-center"
      >
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={
              line.type === "title"
                ? "text-lg font-bold tracking-widest text-(--game-accent)"
                : line.type === "subtitle"
                  ? "h-5 text-transparent select-none"
                  : line.type === "stat"
                    ? "text-sm font-medium text-white/80"
                    : "text-base font-semibold text-white"
            }
          >
            {line.text || "\u00A0"}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
