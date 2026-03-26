import { useMemo, useState, useEffect } from "react";
import { validateGame } from "@/lib/load";
import gameJson from "../src/game.json";
import i18n from "@/i18n";
import type { Player } from "@/types/player";
import { useTranslation } from "react-i18next";
import { FinalBetting } from "@/components/final/FinalBetting";
import { FinalQuestion } from "@/components/final/FinalQuestion";
import { Host } from "@/components/host/host";

export function meta() {
    return [
        { title: "Final Round" },
        { name: "description", content: "Final round" },
    ];
}

type Phase = "betting" | "questions";

export default function FinalRound() {
    const game = useMemo(() => validateGame(gameJson), []);
    const { t } = useTranslation();
    const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";

    const [players] = useState<Player[]>(() =>
        JSON.parse(localStorage.getItem("players") || "[]")
    );

    const playersInFinal = useMemo(
        () => players.filter((p) => p.score > 0),
        [players]
    );

    useEffect(() => {
        if (players.length > 0 && playersInFinal.length === 0) {
            window.location.href = "/end";
        }
    }, [players.length, playersInFinal.length]);

    const [phase, setPhase] = useState<Phase>("betting");
    const [bets, setBets] = useState<Record<string, number>>({});
    const [showFinalHost, setShowFinalHost] = useState(true);
    const finalQuestion = game.finalQuestion;

    useEffect(() => {
        if (phase !== "betting") return;
        const t = setTimeout(() => setShowFinalHost(false), 4000);
        return () => clearTimeout(t);
    }, [phase]);

    function handleAllBetsPlaced(newBets: Record<string, number>) {
        setBets(newBets);
        setPhase("questions");
    }

    function handleAllAnswered(results: { player: Player; isCorrect: boolean; bet: number; newScore: number }[]) {
        const updated = players.map((p) => {
            const entry = results.find((r) => r.player.id === p.id);
            return entry ? { ...p, score: entry.newScore } : p;
        });
        localStorage.setItem("players", JSON.stringify(updated));
        window.location.href = "/end";
    }

    return (
        <main className="game-bg flex h-screen w-full flex-col items-center p-6 text-white">
            {phase === "betting" && showFinalHost && (
                <Host
                    visible
                    isOnboarding={false}
                    responseType="final"
                />
            )}
            <h1 className="mb-4 text-center text-2xl font-bold text-(--game-accent)">
                {game.title[currLanguage]}
            </h1>
            <h2 className="mb-8 text-center text-3xl font-extrabold text-white">
                {t("game.finalRound")}
            </h2>
            <div className="mb-8 text-center text-xl text-white/60">
                {finalQuestion.category[currLanguage]}
            </div>
            <div className="mb-10 text-white/50">
                {t("game.finalExplanation")}
            </div>

            {phase === "betting" && (
                <FinalBetting
                    players={playersInFinal}
                    onAllBetsPlaced={handleAllBetsPlaced}
                />
            )}

            {phase === "questions" && (
                <FinalQuestion
                    players={playersInFinal}
                    bets={bets}
                    question={finalQuestion}
                    onAllAnswered={handleAllAnswered}
                />
            )}
        </main>
    );
}
