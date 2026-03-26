import type { Player } from "@/types/player";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";

type Props = {
    players: Player[];
    currentRound: number;
    totalRounds: number;
    onNextRound: () => void;
};

const MEDAL_COLORS = ["var(--game-medal-gold)", "var(--game-medal-silver)", "var(--game-medal-bronze)"] as const;

export function RoundResults({ players, currentRound, totalRounds, onNextRound }: Props) {
    const { t } = useTranslation();
    const isLastRound = currentRound + 1 >= totalRounds;
    const sorted = [...players].sort((a, b) => b.score - a.score);

    return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-10">
            <motion.h1
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-5xl font-extrabold text-(--game-accent)"
            >
                {isLastRound
                    ? t("results.gameOver")
                    : t("results.roundComplete", { round: currentRound + 1 })}
            </motion.h1>

            <div className="flex w-full max-w-2xl flex-col gap-4">
                {sorted.map((player, idx) => {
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
                            <span
                                className={`font-mono text-2xl font-extrabold ${
                                    idx === 0 ? "text-(--game-accent)" : "text-white/70"
                                }`}
                            >
                                {t("results.score", { score: player.score })}
                            </span>
                        </motion.div>
                    );
                })}
            </div>

            <motion.button
                type="button"
                onClick={onNextRound}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.15 * sorted.length + 0.3 }}
                className="cursor-pointer rounded-full bg-(--game-accent) p-7 text-2xl font-extrabold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
            >
                {isLastRound ? t("results.finish") : t("results.nextRound")}
            </motion.button>
        </div>
    );
}
