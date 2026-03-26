import type { Player } from "@/types/player";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import i18n from "@/i18n";

type PlayerResult = {
    player: Player;
    answer: string;
    isCorrect: boolean;
    bet: number;
    newScore: number;
};

type Props = {
    players: Player[];
    results: PlayerResult[];
    onFinish: () => void;
};

export function FinalResults({ players, results, onFinish }: Props) {
    const { t } = useTranslation();
    const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";

    return (
        <div className="flex w-full max-w-2xl flex-col items-center gap-8">
            <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-4xl font-extrabold text-(--game-accent)"
            >
                {t("results.gameOver")}
            </motion.h1>

            <div className="flex w-full flex-col gap-4">
                {players.map((player, idx) => {
                    const entry = results.find((r) => r.player.id === player.id);
                    return (
                        <motion.div
                            key={player.id}
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.35, delay: idx * 0.1 }}
                            className={`flex items-center justify-between rounded-2xl border-2 px-8 py-5 ${
                                entry?.isCorrect
                                    ? "border-green-500/40 bg-green-500/10"
                                    : "border-red-500/40 bg-red-500/10"
                            }`}
                        >
                            <div className="flex flex-col gap-1">
                                <span className="text-2xl font-bold text-white">
                                    {player.name}
                                </span>
                                {entry && (
                                    <span className={`text-sm font-bold ${
                                        entry.isCorrect ? "text-green-400" : "text-red-400"
                                    }`}>
                                        {entry.isCorrect
                                            ? (currLanguage === "ru" ? `Верно! +${entry.bet}` : `Correct! +${entry.bet}`)
                                            : (currLanguage === "ru" ? `Неверно! −${entry.bet}` : `Wrong! −${entry.bet}`)}
                                    </span>
                                )}
                            </div>
                            <span className="font-mono text-2xl font-extrabold text-(--game-accent)">
                                {player.score}
                            </span>
                        </motion.div>
                    );
                })}
            </div>

            <motion.button
                type="button"
                onClick={onFinish}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: players.length * 0.1 + 0.3 }}
                className="cursor-pointer rounded-full bg-(--game-accent) px-14 py-5 text-2xl font-extrabold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
            >
                {t("results.finish")}
            </motion.button>
        </div>
    );
}
