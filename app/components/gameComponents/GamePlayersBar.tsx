import type { Player } from "../../types/player";
import { Key } from "./key";
import { Avatar } from "@/components/avatar/avatar";
import { AnimatePresence, motion } from "framer-motion";
import NumberFlow from "@number-flow/react";
import { useMemo, useState, useEffect } from "react";

interface GamePlayersBarProps {
  players: Player[];
  currentPlayerNumber: number;
  answeringPlayer?: Player | null;
  answerResult?: "correct" | "wrong" | null;
  onUpdatePlayer?: (player: Player) => void;
  onSkipToNextRound?: () => void;
}

const shakeVariants = {
  idle: { x: 0 },
  shake: {
    x: [0, -12, 12, -10, 10, -6, 6, -2, 2, 0],
    transition: { duration: 0.5, ease: "easeInOut" as const },
  },
};

function EditableScore({
  value,
  onChange,
}: {
  value: number;
  onChange: (score: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState(String(value));

  useEffect(() => {
    if (!editing) setInput(String(value));
  }, [value, editing]);

  const commit = () => {
    const n = parseInt(input, 10);
    if (!Number.isNaN(n)) onChange(n);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        type="number"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
        className="w-16 rounded bg-white/10 px-1 py-0.5 text-inherit outline-none focus:ring-1 focus:ring-(--game-accent)"
        autoFocus
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        setInput(String(value));
        setEditing(true);
      }}
      className="cursor-pointer rounded px-1 hover:bg-white/10"
      title="Click to edit (dev)"
    >
      <NumberFlow value={value} />
    </button>
  );
}

export function GamePlayersBar({
  players,
  currentPlayerNumber,
  answeringPlayer,
  answerResult,
  onUpdatePlayer,
  onSkipToNextRound,
}: GamePlayersBarProps) {
  const isAnswering = answeringPlayer != null;
  const devMode = useMemo(() => {
    const saved = localStorage.getItem("devMode");
    return saved ? JSON.parse(saved) : false;
  }, []);


  return (
    <motion.div
      layout
      className="flex items-center justify-center gap-4 w-full max-w-full p-4 rounded-2xl"
    >
      {devMode && onSkipToNextRound && (
        <button
          type="button"
          onClick={onSkipToNextRound}
          className="shrink-0 rounded-lg border-2 border-dashed border-(--game-accent)/60 bg-(--game-accent)/10 px-4 py-2 text-sm font-semibold text-(--game-accent) hover:bg-(--game-accent)/20"
        >
          Skip to next round
        </button>
      )}
      <AnimatePresence mode="popLayout">
        {players.map((player, index) => {
          const isCurrent = index === currentPlayerNumber;
          const isActive = isAnswering && answeringPlayer.id === player.id;
          const isHidden = isAnswering && !isActive;

          if (isHidden) return null;

          let cardClass: string;
          if (isActive && answerResult === "correct") {
            cardClass =
              "justify-center border-green-400 bg-green-500/30 shadow-[0_0_24px_rgba(34,197,94,0.4)] px-10 py-5";
          } else if (isActive && answerResult === "wrong") {
            cardClass =
              "justify-center border-red-400 bg-red-500/30 shadow-[0_0_24px_rgba(239,68,68,0.4)] px-10 py-5";
          } else if (isActive) {
            cardClass =
              "justify-center border-white/10 bg-white/[0.07] shadow-[0_0_24px_rgba(34,197,94,0.3)] px-10 py-5";
          } else if (isCurrent) {
            cardClass =
              "border-dashed border-(--game-accent) bg-(--game-accent)/25 shadow-[0_0_16px_rgba(184,150,0,0.2)] px-5 py-3";
          } else {
            cardClass =
              "border border-white/10 bg-white/[0.07] hover:bg-white/10 px-5 py-3";
          }

          return (
            <motion.div
              key={player.id}
              layout
              initial={false}
              animate={{
                flex: isActive ? 1 : 0,
                opacity: 1,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                scale: 0.8,
              }}
              transition={{
                layout: { duration: 0.4, ease: "easeInOut" },
                opacity: { duration: 0.25 },
                scale: { duration: 0.3 },
              }}
              className={`flex items-center gap-4 rounded-xl border-2 transition-colors duration-300 ${cardClass}`}
            >
              <motion.div
                className="flex items-center gap-4 w-full"
                variants={shakeVariants}
                animate={isActive && answerResult === "wrong" ? "shake" : "idle"}
              >
                <Avatar player={player} />
                <Key keyValue={player.answerKey} />
                <div className="flex flex-col min-w-0">
                  <span
                    className={`font-semibold truncate max-w-36 ${
                      isActive ? "text-xl" : "text-base"
                    } ${
                      isActive && answerResult === "correct"
                        ? "text-green-100"
                        : isActive && answerResult === "wrong"
                          ? "text-red-100"
                          : "text-white"
                    }`}
                  >
                    {player.name}
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      isActive ? "text-xl" : "text-lg"
                    } ${
                      isActive && answerResult === "correct"
                        ? "text-green-200"
                        : isActive && answerResult === "wrong"
                          ? "text-red-200"
                          : "text-(--game-accent)"
                    }`}
                  >
                    {devMode && onUpdatePlayer ? (
                      <EditableScore
                        value={player.score}
                        onChange={(score) =>
                          onUpdatePlayer({ ...player, score })
                        }
                      />
                    ) : (
                      <NumberFlow value={player.score} />
                    )}
                  </span>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
}
