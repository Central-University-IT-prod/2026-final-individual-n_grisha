import type { Question as QuestionType, CatInBagQuestion } from "@/types/jeopardy";
import { useTranslation } from "react-i18next";
import type { Player } from "@/types/player";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Question } from "@/components/questions/question";

const INTRO_DELAY_MS = 2500;
const WINNER_DELAY_MS = 2000;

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

type Phase = "intro" | "auction" | "winner" | "question";

interface BidEntry {
    playerId: string;
    amount: number;
    isVaBank: boolean;
}

export function Auction({ question, categoryTitle, players, openerPlayer, answeringPlayer, answerResult, onClose, onAnswer, onReady }: Props) {
    const { t, i18n } = useTranslation();
    const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";

    const nominalPrice = question.price;

    const orderedPlayerIds = useMemo(() => {
        const openerIdx = players.findIndex((p) => p.id === openerPlayer.id);
        const rotated =
            openerIdx > 0
                ? [...players.slice(openerIdx), ...players.slice(0, openerIdx)]
                : [...players];
        return rotated.filter((p) => p.score > 0).map((p) => p.id);
    }, [players, openerPlayer]);

    const [phase, setPhase] = useState<Phase>("intro");
    const [activePlayers, setActivePlayers] = useState<string[]>(orderedPlayerIds);
    const [currentTurnId, setCurrentTurnId] = useState<string>(orderedPlayerIds[0] ?? openerPlayer.id);
    const [highestBid, setHighestBid] = useState<BidEntry | null>(null);
    const [bidInput, setBidInput] = useState("");
    const [auctionWinner, setAuctionWinner] = useState<{ player: Player; amount: number } | null>(null);

    const currentBidder = players.find((p) => p.id === currentTurnId) ?? null;
    const minBid = highestBid ? highestBid.amount + 1 : nominalPrice;
    const maxBid = currentBidder?.score ?? 0;
    const isVaBankActive = highestBid?.isVaBank ?? false;
    const canBidNormally = !isVaBankActive && maxBid >= minBid;
    const canVaBank =
        currentBidder != null &&
        currentBidder.score > 0 &&
        (highestBid
            ? currentBidder.score > highestBid.amount
            : currentBidder.score >= nominalPrice);

    useEffect(() => {
        const timer = setTimeout(() => setPhase("auction"), INTRO_DELAY_MS);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (phase !== "auction" || auctionWinner) return;
        if (orderedPlayerIds.length <= 1) {
            const winnerId = orderedPlayerIds[0] ?? openerPlayer.id;
            const winner = players.find((p) => p.id === winnerId) ?? openerPlayer;
            setAuctionWinner({ player: winner, amount: nominalPrice });
            onReady?.(winner, nominalPrice);
            setPhase("winner");
        }
    }, [phase]);

    useEffect(() => {
        if (phase !== "winner") return;
        const timer = setTimeout(() => setPhase("question"), WINNER_DELAY_MS);
        return () => clearTimeout(timer);
    }, [phase]);

    function finishAuction(winnerId: string, amount: number) {
        const winner = players.find((p) => p.id === winnerId) ?? openerPlayer;
        setAuctionWinner({ player: winner, amount });
        onReady?.(winner, amount);
        setPhase("winner");
    }

    function getNextTurnId(active: string[], afterId: string): string | null {
        const idx = active.indexOf(afterId);
        if (idx === -1 || active.length <= 1) return null;
        return active[(idx + 1) % active.length];
    }

    function handleBid() {
        if (!currentBidder) return;
        const val = parseInt(bidInput, 10);
        if (isNaN(val) || val < minBid || val > maxBid) return;

        const isVaBank = val === currentBidder.score;
        const bid: BidEntry = { playerId: currentBidder.id, amount: val, isVaBank };
        setHighestBid(bid);
        setBidInput("");

        const nextId = getNextTurnId(activePlayers, currentBidder.id);
        if (!nextId) {
            finishAuction(bid.playerId, bid.amount);
        } else {
            setCurrentTurnId(nextId);
        }
    }

    function handleVaBank() {
        if (!currentBidder || !canVaBank) return;
        const bid: BidEntry = { playerId: currentBidder.id, amount: currentBidder.score, isVaBank: true };
        setHighestBid(bid);
        setBidInput("");

        const nextId = getNextTurnId(activePlayers, currentBidder.id);
        if (!nextId) {
            finishAuction(bid.playerId, bid.amount);
        } else {
            setCurrentTurnId(nextId);
        }
    }

    function handlePass() {
        if (!currentBidder) return;
        const passerId = currentBidder.id;
        const newActive = activePlayers.filter((id) => id !== passerId);
        setActivePlayers(newActive);

        if (newActive.length <= 1) {
            if (newActive.length === 1) {
                const winnerId = newActive[0];
                const amount = highestBid?.amount ?? nominalPrice;
                finishAuction(winnerId, amount);
            } else {
                finishAuction(openerPlayer.id, nominalPrice);
            }
            return;
        }

        const passerOldIdx = activePlayers.indexOf(passerId);
        const nextIdx = passerOldIdx % newActive.length;
        const nextId = newActive[nextIdx];

        if (highestBid && nextId === highestBid.playerId) {
            finishAuction(highestBid.playerId, highestBid.amount);
            return;
        }

        setCurrentTurnId(nextId);
        setBidInput("");
    }

    const label = currLanguage === "ru" ? "Аукцион!" : "Auction!";
    const leaderPlayer = highestBid ? players.find((p) => p.id === highestBid.playerId) : null;

    return (
        <div className="game-board-bg relative flex h-full w-full flex-col rounded-[3rem] p-10 overflow-hidden">
            <motion.div
                layout
                className={
                    phase !== "intro"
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
                    style={
                        phase === "intro"
                            ? { backgroundImage: "var(--game-shimmer-gradient)" }
                            : undefined
                    }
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

            {phase === "auction" && !auctionWinner && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                    className="flex flex-1 flex-row items-stretch gap-8 px-6 py-4 overflow-hidden"
                >
                    {/* Left column: players */}
                    <div className="flex w-1/2 flex-col gap-3 overflow-auto pr-2">
                        <div className="mb-2 rounded-xl bg-(--game-panel)/40 px-4 py-3 text-center">
                            {highestBid && leaderPlayer ? (
                                <p className="text-sm font-semibold text-white/70">
                                    {t("auction.currentBid", {
                                        amount: highestBid.amount,
                                        name: leaderPlayer.name,
                                    })}
                                    {highestBid.isVaBank && (
                                        <span className="ml-2 font-bold text-red-400">
                                            ({t("auction.vaBank")})
                                        </span>
                                    )}
                                </p>
                            ) : (
                                <p className="text-sm font-semibold text-white/40">
                                    {t("auction.noBidYet", { min: nominalPrice })}
                                </p>
                            )}
                        </div>

                        {isVaBankActive && (
                            <p className="mb-1 text-center text-xs font-semibold text-red-400/80">
                                {t("auction.vaBankActive")}
                            </p>
                        )}

                        {players.map((player, idx) => {
                            const isActive = activePlayers.includes(player.id);
                            const isCurrent = currentTurnId === player.id;
                            const isLeader = highestBid?.playerId === player.id;

                            return (
                                <motion.div
                                    key={player.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.3, delay: idx * 0.08 }}
                                    className={`flex flex-row items-center justify-between rounded-xl border-2 px-5 py-4 transition-all ${
                                        !isActive
                                            ? "border-white/5 bg-(--game-panel)/30 opacity-40"
                                            : isCurrent
                                              ? "border-(--game-accent) bg-(--game-accent)/10 shadow-[0_0_16px_rgba(184,150,0,0.3)]"
                                              : isLeader
                                                ? "border-green-500/50 bg-green-500/10"
                                                : "border-white/10 bg-(--game-panel)/50"
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        {isCurrent && isActive && (
                                            <span className="h-2.5 w-2.5 rounded-full bg-(--game-accent) animate-pulse" />
                                        )}
                                        {isLeader && !isCurrent && isActive && (
                                            <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                                        )}
                                        <div className="flex flex-col">
                                            <span
                                                className={`text-lg font-bold ${isActive ? "text-white" : "text-white/40"}`}
                                            >
                                                {player.name}
                                            </span>
                                            <span className="text-xs text-white/40">
                                                {player.score}{" "}
                                                {currLanguage === "ru" ? "очк." : "pts"}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        {!isActive ? (
                                            <span className="text-sm font-semibold text-white/30">
                                                {t("auction.eliminated")}
                                            </span>
                                        ) : isLeader && highestBid ? (
                                            <span className="font-mono text-xl font-bold text-green-400">
                                                {highestBid.amount}
                                                {highestBid.isVaBank && (
                                                    <span className="ml-2 text-xs font-semibold text-red-400">
                                                        {t("auction.vaBank")}
                                                    </span>
                                                )}
                                            </span>
                                        ) : (
                                            <span className="font-mono text-xl font-bold text-white/20">
                                                {t("auction.noBet")}
                                            </span>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>

                    <div className="flex w-1/2 flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed border-(--game-accent)/30 bg-(--game-panel)/30 p-8">
                        {currentBidder ? (
                            <>
                                <p className="text-center text-xl font-bold text-(--game-accent)">
                                    {t("auction.playerBet", { name: currentBidder.name })}
                                </p>

                                {canBidNormally && (
                                    <>
                                        <p className="text-xs text-white/40">
                                            {t("auction.minBet", { min: minBid })} ·{" "}
                                            {t("auction.maxBet", { max: maxBid })}
                                        </p>
                                        <form
                                            onSubmit={(e) => {
                                                e.preventDefault();
                                                handleBid();
                                            }}
                                            className="flex w-full max-w-xs flex-col items-center gap-4"
                                        >
                                            <input
                                                type="number"
                                                min={minBid}
                                                max={maxBid}
                                                autoFocus
                                                value={bidInput}
                                                onChange={(e) => setBidInput(e.target.value)}
                                                placeholder={String(minBid)}
                                                className="w-full rounded-2xl border-2 border-white/20 bg-white/10 px-6 py-5 text-center text-4xl font-extrabold text-white placeholder-white/20 outline-none focus:border-(--game-accent) transition-colors [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                            />
                                            <button
                                                type="submit"
                                                className="cursor-pointer w-full rounded-xl bg-(--game-accent) py-3 text-lg font-bold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
                                            >
                                                {t("auction.bet")}
                                            </button>
                                        </form>
                                    </>
                                )}

                                {isVaBankActive && !canVaBank && (
                                    <p className="text-center text-sm text-red-400/80">
                                        {t("auction.vaBankActive")}
                                    </p>
                                )}

                                <div className="flex w-full max-w-xs gap-3">
                                    {canVaBank && (
                                        <button
                                            type="button"
                                            onClick={handleVaBank}
                                            className="cursor-pointer flex-1 rounded-xl bg-red-600 py-3 text-lg font-bold text-white transition-colors hover:bg-red-500"
                                        >
                                            {t("auction.allIn")} ({currentBidder.score})
                                        </button>
                                    )}
                                    {highestBid && (
                                        <button
                                            type="button"
                                            onClick={handlePass}
                                            className="cursor-pointer flex-1 rounded-xl bg-white/10 py-3 text-lg font-bold text-white transition-colors hover:bg-white/20"
                                        >
                                            {t("auction.pass")}
                                        </button>
                                    )}
                                </div>

                                {!canBidNormally && !canVaBank && (
                                    <div className="flex flex-col items-center gap-3">
                                        <p className="text-center text-sm text-white/40">
                                            {currLanguage === "ru"
                                                ? "Вы не можете перебить ставку"
                                                : "You can't outbid the current bet"}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={handlePass}
                                            className="cursor-pointer w-full max-w-xs rounded-xl bg-white/10 py-3 text-lg font-bold text-white transition-colors hover:bg-white/20"
                                        >
                                            {t("auction.pass")}
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="text-center text-2xl font-bold text-(--game-accent)">
                                {t("auction.allBetsIn")}
                            </p>
                        )}
                    </div>
                </motion.div>
            )}

            <div className="flex flex-1 flex-col min-h-0 overflow-hidden">
                <AnimatePresence mode="wait">
                    {phase === "winner" && auctionWinner && (
                        <motion.div
                            key="winner"
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, y: -24, transition: { duration: 0.3, ease: [0.32, 0.72, 0, 1] } }}
                            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
                            className="flex flex-1 flex-col items-center justify-center gap-4 min-h-0"
                        >
                            <motion.p
                                initial={{ y: 16, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ duration: 0.3, delay: 0.08, ease: [0.32, 0.72, 0, 1] }}
                                className="text-center text-4xl font-extrabold text-(--game-accent)"
                            >
                                {t("auction.winner", {
                                    name: auctionWinner.player.name,
                                    amount: auctionWinner.amount,
                                })}
                            </motion.p>
                        </motion.div>
                    )}
                    {phase === "question" && auctionWinner && (
                        <motion.div
                            key="question"
                            initial={{ opacity: 0, y: 32 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
                            className="flex flex-1 flex-col min-h-0"
                        >
                            <Question
                                question={{ ...(question as QuestionType), price: auctionWinner.amount }}
                                categoryTitle={categoryTitle}
                                answeringPlayer={answeringPlayer}
                                answerResult={answerResult}
                                onAnswer={onAnswer!}
                                onClose={onClose!}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
