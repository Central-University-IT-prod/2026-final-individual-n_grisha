import { useEffect, useRef, useState } from "react";
import type { Player } from "@/types/player";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Credits } from "@/components/end/credits";
import { updateSavedPlayersCoins } from "@/lib/savedPlayers";

const MEDAL_COLORS = ["var(--game-medal-gold)", "var(--game-medal-silver)", "var(--game-medal-bronze)"] as const;

const COINS_BY_PLACEMENT = [100, 75, 50, 25] as const;

export function meta() {
    return [
        { title: "Game Over" },
        { name: "description", content: "Final leaderboard" },
    ];
}

export default function End() {
    const { t } = useTranslation();

    const [players] = useState<Player[]>(() =>
        JSON.parse(localStorage.getItem("players") || "[]")
    );

    const sorted = [...players].sort((a, b) => b.score - a.score);

    const playersWithCoins = sorted.map((player, idx) => {
        const coinsAwarded = COINS_BY_PLACEMENT[Math.min(idx, COINS_BY_PLACEMENT.length - 1)];
        return { ...player, coins: (player.coins ?? 0) + coinsAwarded };
    });

    const [currentRound] = useState(() => {
        const saved = localStorage.getItem("currentRound");
        return saved ? Number(saved) : -1;
    });

    function saveGame(_scoreboard: Player[]) {
        localStorage.setItem("players", JSON.stringify(_scoreboard));
        updateSavedPlayersCoins(_scoreboard);

        if (currentRound < 0) {
            return;
        }

        if (localStorage.getItem("gameHistory") == null) {
            localStorage.setItem("gameHistory", JSON.stringify([]));
        }
        const gameHistory = JSON.parse(localStorage.getItem("gameHistory") || "[]");
        gameHistory.push(_scoreboard)
        localStorage.setItem("gameHistory", JSON.stringify(gameHistory));
        localStorage.setItem("currentRound", "-1");
        localStorage.setItem("currentPlayerNumber", "0");
        localStorage.setItem("answeredQuestions", "[]");
        localStorage.setItem("catInBagBet", "null");
        localStorage.setItem("answerResult", "null");
        localStorage.setItem("selectedQuestion", "null");
        localStorage.setItem("answeringPlayer", "null");
        localStorage.setItem("visibleUpTo", "-1");
        localStorage.setItem("gameInSession", "false");
    }

    const savedToHistoryRef = useRef(false);

    useEffect(() => {
        if (savedToHistoryRef.current) return;
        savedToHistoryRef.current = true;
        saveGame(playersWithCoins);
    }, [playersWithCoins]);


    function handleBackToHome() {
        localStorage.removeItem("currentRound");
        localStorage.removeItem("answeredQuestions");
        window.location.href = "/";
    }

    return (
        <main className="game-bg flex h-screen w-full flex-col items-center justify-center p-6 text-white">
            <motion.h1
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-10 text-5xl font-extrabold text-(--game-accent)"
            >
                {t("results.gameOver")}
            </motion.h1>

            <div className="flex w-full max-w-2xl flex-col gap-4">
                {playersWithCoins.map((player, idx) => {
                    const medal = idx < 3 ? MEDAL_COLORS[idx] : undefined;
                    return (
                        <motion.div
                            key={player.id}
                            initial={{ opacity: 0, x: -40 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4, delay: 0.15 * idx }}
                            className={`flex items-center justify-between rounded-2xl border-2 px-8 py-5 ${
                                idx === 0
                                    ? "border-(--game-accent) bg-(--game-accent)/10 shadow-[0_0_20px_rgba(184,150,0,0.2)]"
                                    : "border-white/10 bg-(--game-panel)/50"
                            }`}
                        >
                            <div className="flex items-center gap-5">
                                <span
                                    className="flex h-10 w-10 items-center justify-center rounded-full text-lg font-extrabold"
                                    style={{
                                        backgroundColor: medal ? `color-mix(in srgb, ${medal} 20%, transparent)` : "rgba(255,255,255,0.05)",
                                        color: medal ?? "rgba(255,255,255,0.4)",
                                        border: medal ? `2px solid ${medal}` : "2px solid rgba(255,255,255,0.1)",
                                    }}
                                >
                                    {idx + 1}
                                </span>
                                <span className="text-2xl font-bold text-white">
                                    {player.name}
                                </span>
                            </div>
                            <div className="flex flex-col items-end gap-0.5">
                                <span
                                    className={`font-mono text-2xl font-extrabold ${
                                        idx === 0 ? "text-(--game-accent)" : "text-white/70"
                                    }`}
                                >
                                    {t("results.score", { score: player.score })}
                                </span>
                                <span className="text-sm font-semibold text-(--game-accent)/90">
                                    {t("avatarEditor.coins", { count: player.coins })}
                                </span>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <motion.button
                type="button"
                onClick={handleBackToHome}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.15 * playersWithCoins.length + 0.3 }}
                className="mt-10 cursor-pointer rounded-full bg-(--game-accent) px-14 py-5 text-2xl font-extrabold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
            >
                {t("results.finish")}
            </motion.button>
            <div className="mt-8 h-48 w-full max-w-2xl overflow-hidden">
                <Credits />
            </div>
        </main>
    );
}
