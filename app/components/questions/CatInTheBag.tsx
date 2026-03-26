import type { Question as QuestionType, CatInBagQuestion } from "@/types/jeopardy";
import { useTranslation } from "react-i18next";
import type { Player } from "@/types/player";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Question } from "@/components/questions/question";

const TOTAL_SECONDS = 30;
const INTRO_DELAY_MS = 2500;

type Props = {
    question: CatInBagQuestion | QuestionType;
    categoryTitle?: string;
    players: Player[];
    openerPlayer: Player;
    answeringPlayer: Player | null;
    answerResult?: "correct" | "wrong" | null;
    onClose?: () => void;
    onAnswer?: (playerId: string, answer: string) => void;
    onReady?: (selectedPlayer: Player, betAmount: number) => void;
    round: number;
};

type Phase = "intro" | "picker" | "question";

export function CatInTheBag({ question, categoryTitle, players, openerPlayer, answeringPlayer, answerResult, onClose, onAnswer, onReady, round }: Props) {
    const { t, i18n } = useTranslation();
    const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";
    const [phase, setPhase] = useState<Phase>("intro");
    const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
    const BET_OPTIONS = round === 0 ? ([100, 500]) : ([200, 1000]);
    const [selectedBet, setSelectedBet] = useState<typeof BET_OPTIONS[number] | null>(null);

    const otherPlayers = players.filter((p) => p.id !== openerPlayer.id);
    const canProceed = selectedPlayer && selectedBet;

    useEffect(() => {
        const timer = setTimeout(() => setPhase("picker"), INTRO_DELAY_MS);
        return () => clearTimeout(timer);
    }, []);

    const handleConfirm = () => {
        if (!canProceed) return;
        onReady?.(selectedPlayer!, selectedBet!);
        setPhase("question");
    };

    const label = currLanguage === "ru" ? "Кот в мешке!" : "Cat in the bag!";

    return (
        <div className="game-board-bg relative flex h-full w-full flex-col rounded-[3rem] p-10 overflow-hidden">
            <motion.div
                layout
                className={phase !== "intro"
                    ? "w-full flex justify-start"
                    : "absolute inset-0 flex items-center justify-center"
                }
                transition={{ layout: { duration: 0.6, ease: [0.32, 0.72, 0, 1] } }}
            >
                <motion.h1
                    layout
                    className={`font-extrabold whitespace-nowrap ${
                        phase !== "intro"
                            ? "text-(--game-accent)"
                            : "bg-clip-text text-transparent bg-size-[200%_100%] animate-shimmer"
                    }`}
                    style={phase === "intro" ? { backgroundImage: "var(--game-shimmer-gradient)" } : undefined}
                    animate={{
                        fontSize: phase !== "intro" ? "2rem" : "5rem",
                    }}
                    transition={{
                        fontSize: { duration: 0.6, ease: [0.32, 0.72, 0, 1] },
                        layout: { duration: 0.6, ease: [0.32, 0.72, 0, 1] },
                    }}
                >
                    {label}
                </motion.h1>
            </motion.div>

            {phase === "picker" && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="flex flex-1 flex-col items-center justify-center gap-8 px-12"
                >
                    <p className="text-xl text-white/80">
                        {currLanguage === "ru"
                            ? `${openerPlayer.name}, выберите игрока и ставку:`
                            : `${openerPlayer.name}, pick a player and bet:`}
                    </p>

                    <div className="flex flex-col gap-4">
                        <p className="text-lg font-semibold text-(--game-accent)">
                            {currLanguage === "ru" ? "Кто отвечает?" : "Who answers?"}
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            {otherPlayers.map((p) => (
                                <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setSelectedPlayer(p)}
                                    className={`cursor-pointer rounded-full px-6 py-3 font-bold text-lg transition-colors ${
                                        selectedPlayer?.id === p.id
                                            ? "bg-(--game-accent) text-(--game-accent-foreground)"
                                            : "bg-white/10 text-white hover:bg-white/20"
                                    }`}
                                >
                                    {p.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <p className="text-lg font-semibold text-(--game-accent)">
                            {currLanguage === "ru" ? "Ставка" : "Bet amount"}
                        </p>
                        <div className="flex justify-center gap-4">
                            {BET_OPTIONS.map((bet) => (
                                <button
                                    key={bet}
                                    type="button"
                                    onClick={() => setSelectedBet(bet)}
                                    className={`cursor-pointer rounded-full px-8 py-4 font-bold text-2xl transition-colors ${
                                        selectedBet === bet
                                            ? "bg-(--game-accent) text-(--game-accent-foreground)"
                                            : "bg-white/10 text-white hover:bg-white/20"
                                    }`}
                                >
                                    {bet}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={!canProceed}
                        className={`rounded-full px-12 py-4 font-bold text-xl transition-colors ${
                            canProceed
                                ? "cursor-pointer bg-(--game-accent) text-(--game-accent-foreground) hover:bg-(--game-accent-hover)"
                                : "cursor-not-allowed bg-white/10 text-white/50"
                        }`}
                    >
                        {currLanguage === "ru" ? "Показать вопрос" : "Show question"}
                    </button>
                </motion.div>
            )}

            {phase === "question" && selectedBet && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="flex-1 flex flex-col min-h-0"
                >
                    <Question
                        question={{ ...question, price: selectedBet }}
                        categoryTitle={categoryTitle}
                        answeringPlayer={answeringPlayer}
                        answerResult={answerResult}
                        onAnswer={onAnswer!}
                        onClose={onClose!}
                    />
                </motion.div>
            )}
        </div>
    );
}