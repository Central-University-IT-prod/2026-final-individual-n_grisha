import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Trash2 } from "lucide-react";
import type { Player } from "@/types/player";
import { getSavedPlayers, removeSavedPlayer, updateSavedPlayer } from "@/lib/savedPlayers";
import { Avatar } from "@/components/avatar/avatar";
import { AvatarEditor } from "@/components/avatar/avatarEditor";

type SavedPlayersBarProps = {
  players: Player[];
  onAdd(player: Player): void;
  refreshTrigger?: number;
  onSave?: () => void;
  onUpdatePlayer?: (player: Player) => void;
  maxPlayers?: number;
};

export function SavedPlayersBar({ players, onAdd, refreshTrigger = 0, onSave, onUpdatePlayer, maxPlayers = 4 }: SavedPlayersBarProps) {
  const { t } = useTranslation();
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const saved = useMemo(() => getSavedPlayers(), [refreshTrigger]);
  const currentIds = useMemo(
    () => new Set(players.map((p) => p.id)),
    [players]
  );

  const isInCurrent = (p: Player) => currentIds.has(p.id);
  const canAddMore = players.length < maxPlayers;

  const handleDelete = (e: React.MouseEvent, playerId: string) => {
    e.stopPropagation();
    removeSavedPlayer(playerId);
    onSave?.();
  };

  return (
    <div className="flex w-full min-w-44 flex-col gap-1 rounded-lg border border-(--game-accent)/20 bg-(--game-panel)/60 p-2">
      <p className="text-(--game-accent) text-xs font-semibold uppercase tracking-wider px-1 pb-1 border-b border-white/10">
        {t("savedPlayers.title")}
      </p>
      <div className="flex flex-col gap-0.5">
        {saved.length === 0 ? (
          <p className="px-2 py-2 text-xs text-white/40">{t("savedPlayers.noSavedPlayers")}</p>
        ) : saved.map((p) => {
          const inCurrent = isInCurrent(p);
          return (
            <div
              key={p.id}
              className={`
                flex items-center gap-2 text-left px-2 py-1.5 rounded text-sm font-medium truncate max-w-full
                transition-colors
                ${inCurrent ? "text-white/40" : "text-white/90"}
              `}
            >
              <Avatar
                player={p}
                onEdit={() => setEditingPlayer(p)}
              />
              <button
                type="button"
                onClick={() => !inCurrent && canAddMore && onAdd(p)}
                disabled={inCurrent || !canAddMore}
                className={`
                  min-w-0 flex-1 truncate text-left
                  ${inCurrent || !canAddMore
                    ? "cursor-default"
                    : "hover:text-(--game-accent) cursor-pointer"
                  }
                `}
                title={inCurrent ? t("savedPlayers.alreadyAdded", { name: p.name }) : !canAddMore ? t("savedPlayers.maxPlayersReached") : t("savedPlayers.addName", { name: p.name })}
              >
                {p.name}
              </button>
              <button
                type="button"
                onClick={(e) => handleDelete(e, p.id)}
                className="p-1.5 cursor-pointer rounded-md text-white/50 hover:text-red-400 hover:bg-red-900/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50"
                aria-label={t("playerBar.deletePlayer", { name: p.name })}
                title={t("playerBar.deletePlayer", { name: p.name })}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
      <AvatarEditor
        player={editingPlayer}
        open={!!editingPlayer}
        onOpenChange={(open) => !open && setEditingPlayer(null)}
        onSave={(updated) => {
          updateSavedPlayer(updated);
          onSave?.();
          if (currentIds.has(updated.id)) {
            onUpdatePlayer?.(updated);
          }
          setEditingPlayer(null);
        }}
      />
    </div>
  );
}
