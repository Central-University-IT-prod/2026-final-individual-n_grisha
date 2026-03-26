import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import type { Player } from "@/types/player";
import { useState } from "react";

const MEDAL_COLORS = ["var(--game-medal-gold)", "var(--game-medal-silver)", "var(--game-medal-bronze)"] as const;

export function GameHistory() {
    const { t } = useTranslation();

    const [gameHistory] = useState<Player[][]>(() => {
        const saved = localStorage.getItem("gameHistory");
        return saved ? JSON.parse(saved) : [];
    });

    const gamesNewestFirst = [...gameHistory].reverse();

    if (gameHistory.length === 0) {
        return (
            <div className="game-bg flex min-h-[200px] w-full flex-col items-center justify-center rounded-2xl p-6 text-white">
                <p className="text-xl font-medium text-white/70">{t("gameHistory.noGames")}</p>
            </div>
        );
    }

    return (
        <div className="game-bg flex w-full flex-col gap-8 rounded-2xl p-6 text-white">
            <motion.h2
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-extrabold text-(--game-accent)"
            >
                {t("gameHistory.title")}
            </motion.h2>

            <div className="flex flex-col gap-10">
                {gamesNewestFirst.map((scoreboard, gameIdx) => {
                    const sorted = [...scoreboard].sort((a, b) => b.score - a.score);
                    const displayNumber = gameHistory.length - gameIdx;
                    return (
                        <motion.section
                            key={gameIdx}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.35, delay: 0.05 * gameIdx }}
                            className="flex flex-col gap-3"
                        >
                            <h3 className="text-lg font-bold text-white/80">
                                {t("gameHistory.gameNumber", { number: displayNumber })}
                            </h3>
                            <div className="flex flex-col gap-2">
                                {sorted.map((player, idx) => {
                                    const medal = idx < 3 ? MEDAL_COLORS[idx] : undefined;
                                    return (
                                        <motion.div
                                            key={player.id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ duration: 0.3, delay: 0.05 * idx }}
                                            className={`flex items-center justify-between rounded-xl border-2 px-5 py-3 ${
                                                idx === 0
                                                    ? "border-(--game-accent) bg-(--game-accent)/10 shadow-[0_0_12px_rgba(184,150,0,0.15)]"
                                                    : "border-white/10 bg-(--game-panel)/50"
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold"
                                                    style={{
                                                        backgroundColor: medal
                                                            ? `color-mix(in srgb, ${medal} 20%, transparent)`
                                                            : "rgba(255,255,255,0.05)",
                                                        color: medal ?? "rgba(255,255,255,0.4)",
                                                        border: medal
                                                            ? `2px solid ${medal}`
                                                            : "2px solid rgba(255,255,255,0.1)",
                                                    }}
                                                >
                                                    {idx + 1}
                                                </span>
                                                <span className="text-lg font-bold text-white">
                                                    {player.name}
                                                </span>
                                            </div>
                                            <span
                                                className={`font-mono text-lg font-extrabold ${
                                                    idx === 0 ? "text-(--game-accent)" : "text-white/70"
                                                }`}
                                            >
                                                {t("results.score", { score: player.score })}
                                            </span>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </motion.section>
                    );
                })}
            </div>
        </div>
    );
}
