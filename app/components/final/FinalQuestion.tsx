import { useEffect, useState, useMemo } from "react";
import type { Player } from "@/types/player";
import { useTranslation } from "react-i18next";
import useSound from "use-sound";
import { getVolume } from "@/lib/soundManager";
import thinkingUrl from "../../src/thinking.mp3";
import { EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import i18n from "@/i18n";
import { isAnswerCorrect } from "@/lib/answerCheck";

const TOTAL_SECONDS = 30;
const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type FinalQuestionData = {
    category: { en: string; ru: string };
    text: { en: string; ru: string };
    answer: { en: string; ru: string };
};

type AnswerResultEntry = {
    player: Player;
    answer: string;
    isCorrect: boolean;
    bet: number;
    newScore: number;
};

type Props = {
    players: Player[];
    bets: Record<string, number>;
    question: FinalQuestionData;
    onAllAnswered: (results: AnswerResultEntry[]) => void;
};

type SubPhase = "reveal" | "answering" | "result";

export function FinalQuestion({ players, bets, question, onAllAnswered }: Props) {
    const { t } = useTranslation();
    const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";
    const [play, { stop }] = useSound(thinkingUrl, { volume: getVolume() });
    const devMode = useMemo(() => {
        const saved = localStorage.getItem("devMode");
        return saved ? JSON.parse(saved) : false;
    }, []);

    const [currentIdx, setCurrentIdx] = useState(0);
    const [subPhase, setSubPhase] = useState<SubPhase>("reveal");
    const [answerInput, setAnswerInput] = useState("");
    const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
    const [results, setResults] = useState<AnswerResultEntry[]>([]);
    const [lastEntry, setLastEntry] = useState<AnswerResultEntry | null>(null);

    const player = players[currentIdx];
    const correctAnswerRaw = question.answer[currLanguage];

    useEffect(() => {
        if (subPhase === "answering") {
            play();
            return () => stop();
        }
    }, [subPhase, play, stop]);

    useEffect(() => {
        if (subPhase !== "answering") return;
        if (timeLeft <= 0) {
            submitAnswer("");
            return;
        }
        const id = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
        return () => clearInterval(id);
    }, [subPhase, timeLeft]);

    const progress = timeLeft / TOTAL_SECONDS;
    const timerOffset = CIRCUMFERENCE * (1 - progress);
    const timerColor =
        timeLeft > 10 ? "var(--game-timer-ok)" : timeLeft > 5 ? "var(--game-timer-warn)" : "var(--game-timer-danger)";

    function submitAnswer(answer: string) {
        if (!player) return;
        const trimmed = answer.trim();
        const isCorrect = isAnswerCorrect(trimmed, correctAnswerRaw);
        const bet = bets[player.id] ?? 0;
        const scoreDelta = isCorrect ? bet : -bet;
        const newScore = player.score + scoreDelta;

        const entry: AnswerResultEntry = {
            player,
            answer: trimmed || (currLanguage === "ru" ? "(нет ответа)" : "(no answer)"),
            isCorrect,
            bet,
            newScore,
        };

        const newResults = [...results, entry];
        setResults(newResults);
        setLastEntry(entry);
        setSubPhase("result");
    }

    function handleContinue() {
        const isLast = currentIdx >= players.length - 1;
        if (isLast) {
            onAllAnswered(results);
            return;
        }
        setCurrentIdx((prev) => prev + 1);
        setSubPhase("reveal");
        setAnswerInput("");
        setTimeLeft(TOTAL_SECONDS);
        setLastEntry(null);
    }

    if (!player) return null;

    if (subPhase === "reveal") {
        return (
            <div className="flex w-[40%] min-h-[35%] flex-col items-center justify-center gap-5 rounded-2xl border-2 border-white/10 bg-(--game-panel)/50 px-8 py-5">
                <h1 className="text-2xl font-bold text-(--game-accent)">
                    {currLanguage === "ru"
                        ? `Игрок ${player.name} отвечает за ${bets[player.id] ?? 0}`
                        : `${player.name} answers for ${bets[player.id] ?? 0}`}
                </h1>
                <div className="flex items-center gap-2 text-xs text-white/60">
                    <EyeOff className="h-4 w-4" />
                    {currLanguage === "ru"
                        ? `Не подсматривать! Только игрок ${player.name} может видеть этот экран!`
                        : `No peeking! Only ${player.name} should see this screen!`}
                </div>
                <button
                    type="button"
                    onClick={() => {
                        setSubPhase("answering");
                        setTimeLeft(TOTAL_SECONDS);
                        setAnswerInput("");
                    }}
                    className="mt-5 w-full cursor-pointer rounded-xl bg-(--game-accent) py-3 text-lg font-bold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
                >
                    {t("final.beginAnswer")}
                </button>
            </div>
        );
    }

    if (subPhase === "answering") {
        return (
            <div className="flex w-[40%] min-h-[35%] flex-col gap-6 rounded-2xl border-2 border-white/10 bg-(--game-panel)/50 px-8 py-5">
                <div className="flex shrink-0 items-start justify-end">
                    <div className="relative flex items-center justify-center">
                        <svg width="80" height="80" viewBox="0 0 100 100" className="-rotate-90">
                            <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="white" strokeOpacity={0.15} strokeWidth={6} />
                            <circle
                                cx="50" cy="50" r={RADIUS}
                                fill="none" stroke={timerColor} strokeWidth={6}
                                strokeLinecap="round"
                                strokeDasharray={CIRCUMFERENCE} strokeDashoffset={timerOffset}
                                style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
                            />
                        </svg>
                        <span
                            className="absolute text-xl font-bold tabular-nums"
                            style={{ color: timerColor, transition: "color 0.3s" }}
                        >
                            {timeLeft}
                        </span>
                    </div>
                </div>
                <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto px-2">
                    <p className="text-center text-3xl font-extrabold leading-snug text-white">
                        {question.text[currLanguage]}
                    </p>
                </div>
                {devMode && (
                    <p className="text-center text-lg font-bold text-white/50">
                        {t("question.correctAnswer")}{" "}
                        <span className="text-(--game-accent)">{question.answer[currLanguage]}</span>
                    </p>
                )}
                <form
                    className="flex shrink-0 flex-col items-center gap-4"
                    onSubmit={(e) => {
                        e.preventDefault();
                        submitAnswer(answerInput);
                    }}
                >
                    <input
                        name="answer"
                        type="text"
                        autoFocus
                        value={answerInput}
                        onChange={(e) => setAnswerInput(e.target.value)}
                        placeholder={t("question.yourAnswer", { name: player.name })}
                        className="w-full max-w-2xl rounded-full border-2 border-white/20 bg-(--game-panel)/60 px-8 py-4 text-2xl font-bold text-white placeholder-white/40 outline-none transition-colors focus:border-(--game-accent)"
                    />
                    <button
                        type="submit"
                        className="shrink-0 cursor-pointer rounded-full bg-(--game-accent) px-8 py-4 text-xl font-bold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
                    >
                        {t("question.submit")}
                    </button>
                </form>
            </div>
        );
    }

    if (subPhase === "result" && lastEntry) {
        return (
            <div className="flex w-[40%] min-h-[35%] flex-col items-center justify-center gap-6 rounded-2xl border-2 border-white/10 bg-(--game-panel)/50 px-8 py-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col items-center gap-3"
                >
                    <p className="text-2xl font-bold text-white">{lastEntry.player.name}</p>
                    <div className={`rounded-full px-8 py-3 text-xl font-extrabold ${
                        lastEntry.isCorrect ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"
                    }`}>
                        {lastEntry.isCorrect
                            ? (currLanguage === "ru" ? `Верно! +${lastEntry.bet}` : `Correct! +${lastEntry.bet}`)
                            : (currLanguage === "ru" ? `Неверно! −${lastEntry.bet}` : `Wrong! −${lastEntry.bet}`)}
                    </div>
                    <p className="text-sm text-white/40">
                        {t("question.correctAnswer")}{" "}
                        <span className="font-bold text-(--game-accent)">{question.answer[currLanguage]}</span>
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.2 }}
                    className="flex items-center gap-4 rounded-xl border-2 border-white/10 bg-(--game-panel)/30 px-6 py-4"
                >
                    <span className="text-lg text-white/60">
                        {currLanguage === "ru" ? "Счёт:" : "Score:"}
                    </span>
                    <span className="font-mono text-3xl font-extrabold text-(--game-accent)">
                        {lastEntry.newScore}
                    </span>
                </motion.div>

                <button
                    type="button"
                    onClick={handleContinue}
                    className="mt-2 w-full cursor-pointer rounded-xl bg-(--game-accent) py-3 text-lg font-bold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
                >
                    {currentIdx >= players.length - 1
                        ? (currLanguage === "ru" ? "Завершить" : "Finish")
                        : (currLanguage === "ru" ? "Следующий игрок" : "Next player")}
                </button>
            </div>
        );
    }

    return null;
}
