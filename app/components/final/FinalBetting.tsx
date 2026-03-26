import { useState } from "react";
import type { Player } from "@/types/player";
import { useTranslation } from "react-i18next";
import { EyeOff } from "lucide-react";
import i18n from "@/i18n";

type Props = {
    players: Player[];
    onAllBetsPlaced: (bets: Record<string, number>) => void;
};

export function FinalBetting({ players, onAllBetsPlaced }: Props) {
    const { t } = useTranslation();
    const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";
    const [currentIdx, setCurrentIdx] = useState(0);
    const [bidInput, setBidInput] = useState("");
    const [bets, setBets] = useState<Record<string, number>>({});

    const player = players[currentIdx];
    if (!player) return null;

    function handleSubmitBet() {
        if (!player) return;
        const bid = parseInt(bidInput, 10);
        if (isNaN(bid) || bid < 1 || bid > player.score) return;

        const newBets = { ...bets, [player.id]: bid };
        setBets(newBets);
        setBidInput("");

        if (currentIdx >= players.length - 1) {
            onAllBetsPlaced(newBets);
        } else {
            setCurrentIdx((prev) => prev + 1);
        }
    }

    return (
        <div className="flex w-[40%] min-h-[35%] flex-col gap-5 rounded-2xl border-2 border-white/10 bg-(--game-panel)/50 px-8 py-5">
            <h1 className="text-2xl font-bold text-(--game-accent)">
                {currLanguage === "ru"
                    ? `Сейчас ставит: ${player.name}`
                    : `Now betting: ${player.name}`}
            </h1>
            <div className="flex items-center gap-2 text-white/60">
                <EyeOff className="h-4 w-4" />
                {currLanguage === "ru"
                    ? `Не подсматривать! Только игрок ${player.name} может видеть этот экран!`
                    : `No peeking! Only ${player.name} should see this screen!`}
            </div>
            <p className="text-sm text-white/40">
                {currLanguage === "ru"
                    ? `Ваш счёт: ${player.score}. Ставка от 1 до ${player.score}.`
                    : `Your score: ${player.score}. Bet from 1 to ${player.score}.`}
            </p>
            <input
                type="number"
                min={1}
                max={player.score}
                autoFocus
                value={bidInput}
                onChange={(e) => setBidInput(e.target.value)}
                placeholder={`1 – ${player.score}`}
                className="w-full rounded-2xl border-2 border-white/20 bg-white/10 px-6 py-5 text-center text-4xl font-extrabold text-white placeholder-white/20 outline-none transition-colors focus:border-(--game-accent) [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
                type="button"
                onClick={handleSubmitBet}
                className="w-full cursor-pointer rounded-xl bg-(--game-accent) py-3 text-lg font-bold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
            >
                {t("auction.bet")}
            </button>
        </div>
    );
}
