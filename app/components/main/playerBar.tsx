import { Trash2, Bookmark } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import type { Player } from "../../types/player";
import { Key } from "../gameComponents/key";
import { Avatar } from "@/components/avatar/avatar";
import { AvatarEditor } from "@/components/avatar/avatarEditor";
import { AnimatePresence, motion } from "framer-motion";
import { addSavedPlayer, isPlayerSaved, updateSavedPlayer } from "@/lib/savedPlayers";

interface PlayerBarProps {
  players: Player[];
  onDelete: (playerId: string) => void;
  onUpdatePlayer?: (player: Player) => void;
  onSave?: () => void;
}

export function PlayerBar({ players, onDelete, onUpdatePlayer, onSave }: PlayerBarProps) {
  const { t } = useTranslation();
  const [savedSet, setSavedSet] = useState<Set<string>>(() => new Set());
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  const handleSave = (player: Player) => {
    addSavedPlayer(player);
    setSavedSet((prev) => new Set(prev).add(player.id));
    onSave?.();
  };

  const isSaved = (player: Player) =>
    savedSet.has(player.id) || isPlayerSaved(player);

  return (
    <motion.div
      initial={{ scale: 0.97 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex flex-wrap gap-3 w-full p-3 rounded-xl bg-(--game-player-bar)/95 backdrop-blur-sm border border-white/5"
    >
      <AnimatePresence>
        {players.map((player) => (
          <motion.div
            key={player.id}
            initial={{ scale: 0.97, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
          >
            <Avatar
              player={player}
              onEdit={onUpdatePlayer ? () => setEditingPlayer(player) : undefined}
            />
            <span className="text-white/90 font-medium text-sm min-w-0 truncate max-w-32">
              {player.name}
            </span>
            <Key keyValue={player.answerKey} />
            {!isSaved(player) && (
              <button
                type="button"
                className="p-1.5 cursor-pointer rounded-md text-white/50 hover:text-(--game-accent) hover:bg-(--game-accent)/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-(--game-accent)/50"
                onClick={() => handleSave(player)}
                aria-label={t("playerBar.savePlayer", { name: player.name })}
                title={t("playerBar.savePlayer", { name: player.name })}
              >
                <Bookmark className="w-4 h-4" />
              </button>
            )}
            <button
              className="p-1.5 cursor-pointer rounded-md text-white/50 hover:text-red-400 hover:bg-red-900/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
              onClick={() => onDelete(player.id)}
              aria-label={t("playerBar.deletePlayer", { name: player.name })}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
      <AvatarEditor
        player={editingPlayer}
        open={!!editingPlayer}
        onOpenChange={(open) => !open && setEditingPlayer(null)}
        onSave={(updated) => {
          onUpdatePlayer?.(updated);
          if (isSaved(updated)) {
            updateSavedPlayer(updated);
            onSave?.();
          }
          setEditingPlayer(null);
        }}
      />
    </motion.div>
  );
}
