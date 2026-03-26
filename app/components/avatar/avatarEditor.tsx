import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Player } from "@/types/player";
import { Avatar } from "./avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  HATS,
  BORDER_COLORS,
  type HatItem,
  type BorderColorItem,
} from "@/lib/storeInventory";

const PRESET_BG = [
  "grey",
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#eab308",
  "#8b5cf6",
  "#ec4899",
  "#ffffff",
  "#1f2937",
];

type AvatarEditorProps = {
  player: Player | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (player: Player) => void;
};

export function AvatarEditor({
  player,
  open,
  onOpenChange,
  onSave,
}: AvatarEditorProps) {
  const { t } = useTranslation();
  const [hat, setHat] = useState(player?.hat ?? "");
  const [backgroundColor, setBackgroundColor] = useState(
    player?.backgroundColor ?? "grey"
  );
  const [borderColor, setBorderColor] = useState(player?.borderColor ?? "");
  const [purchasedIds, setPurchasedIds] = useState<Set<string>>(new Set());
  const [spentCoins, setSpentCoins] = useState(0);

  useEffect(() => {
    if (open && player) {
      setHat(player.hat ?? "");
      setBackgroundColor(player.backgroundColor ?? "grey");
      setBorderColor(player.borderColor ?? "");
      setPurchasedIds(new Set());
      setSpentCoins(0);
    }
  }, [open, player]);

  const effectiveCoins = (player?.coins ?? 0) - spentCoins;
  const canAfford = (price: number) => effectiveCoins >= price;
  const isOwned = (id: string) =>
    (player?.purchasedItems?.includes(id) ?? false) || purchasedIds.has(id);

  const handleSave = () => {
    if (!player) return;
    const newPurchasedItems = [
      ...(player.purchasedItems ?? []),
      ...Array.from(purchasedIds),
    ];
    onSave({
      ...player,
      hat,
      backgroundColor,
      borderColor: borderColor.trim(),
      coins: effectiveCoins,
      purchasedItems: newPurchasedItems,
    });
    onOpenChange(false);
  };

  const previewPlayer: Player = player
    ? {
        ...player,
        hat,
        backgroundColor,
        borderColor: borderColor.trim(),
      }
    : (null as unknown as Player);

  const selectHat = (item: HatItem) => {
    if (item.price === 0 || canAfford(item.price) || isOwned(item.id)) {
      if (item.price > 0 && !isOwned(item.id)) {
        setPurchasedIds((prev) => new Set(prev).add(item.id));
        setSpentCoins((prev) => prev + item.price);
      }
      setHat(item.src);
    }
  };

  const selectBorderColor = (item: BorderColorItem) => {
    if (item.price === 0 || canAfford(item.price) || isOwned(item.id)) {
      if (item.price > 0 && !isOwned(item.id)) {
        setPurchasedIds((prev) => new Set(prev).add(item.id));
        setSpentCoins((prev) => prev + item.price);
      }
      setBorderColor(item.color);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-(--game-accent)/40 bg-(--game-panel)/95 text-white sm:max-w-2xl [--ring-color:var(--game-accent)]">
        <DialogHeader>
          <DialogTitle className="text-(--game-accent)">
            {t("avatarEditor.title")}
          </DialogTitle>
          <DialogDescription className="text-white/70">
            {player
              ? t("avatarEditor.subtitle", { name: player.name })
              : t("avatarEditor.subtitleGeneric")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-6">
          <div className="flex-1 min-w-0 space-y-4">
            <section>
              <h3 className="text-sm font-semibold text-(--game-accent) uppercase tracking-wider mb-2">
                {t("avatarEditor.background")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {PRESET_BG.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setBackgroundColor(color)}
                    className={`size-8 rounded-full cursor-pointer border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-(--game-accent) ${
                      backgroundColor === color
                        ? "border-(--game-accent) scale-110"
                        : "border-white/20 hover:border-(--game-accent)/60"
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Background ${color}`}
                  />
                ))}
              </div>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-(--game-accent) uppercase tracking-wider mb-2">
                {t("avatarEditor.hats")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {HATS.map((item) => {
                  const available =
                    item.price === 0 || canAfford(item.price) || isOwned(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectHat(item)}
                      disabled={!available}
                      className={`flex flex-col cursor-pointer items-center gap-0.5 rounded-lg border-2 p-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-(--game-accent) ${
                        hat === item.src
                          ? "border-(--game-accent) bg-(--game-accent)/20"
                          : available
                            ? "border-white/20 hover:border-(--game-accent)/60 hover:bg-white/5"
                            : "border-white/10 opacity-50 cursor-not-allowed"
                      }`}
                      title={`${item.name} — ${
                        item.price === 0
                          ? t("avatarEditor.free")
                          : isOwned(item.id)
                            ? t("avatarEditor.purchased")
                            : t("avatarEditor.coins", { count: item.price })
                      }`}
                    >
                      <img
                        src={item.src}
                        alt=""
                        className="size-10 object-contain pointer-events-none"
                        aria-hidden
                      />
                      <span className="text-xs text-white/80">
                        {item.price === 0
                          ? t("avatarEditor.free")
                          : isOwned(item.id)
                            ? t("avatarEditor.purchased")
                            : item.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-(--game-accent) uppercase tracking-wider mb-2">
                {t("avatarEditor.borderColors")}
              </h3>
              <div className="flex flex-wrap gap-2">
                {BORDER_COLORS.map((item) => {
                  const available =
                    item.price === 0 ||
                    canAfford(item.price) ||
                    isOwned(item.id);
                  const isSelected =
                    (item.id === "none" && !borderColor.trim()) ||
                    (item.color && borderColor === item.color);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectBorderColor(item)}
                      disabled={!available}
                      className={`flex flex-col cursor-pointer items-center gap-0.5 rounded-lg border-2 p-2 min-w-16 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-(--game-accent) ${
                        isSelected
                          ? "border-(--game-accent) bg-(--game-accent)/20"
                          : available
                            ? "border-white/20 hover:border-(--game-accent)/60 hover:bg-white/5"
                            : "border-white/10 opacity-50 cursor-not-allowed"
                      }`}
                      title={`${item.name} — ${
                        item.price === 0
                          ? t("avatarEditor.free")
                          : isOwned(item.id)
                            ? t("avatarEditor.purchased")
                            : t("avatarEditor.coins", { count: item.price })
                      }`}
                    >
                      <div
                        className="size-8 rounded-full border-2 border-white/30"
                        style={{
                          backgroundColor:
                            item.id === "none" ? "transparent" : item.color,
                        }}
                      />
                      <span className="text-xs text-white/80">
                        {item.price === 0
                          ? t("avatarEditor.free")
                          : isOwned(item.id)
                            ? t("avatarEditor.purchased")
                            : item.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-3 w-36">
            <div className="scale-150 origin-center">
              {player && <Avatar player={previewPlayer} />}
            </div>
            {player && (
              <>
                <p className="text-center font-semibold text-white truncate w-full">
                  {player.name}
                </p>
                <p className="text-sm font-medium text-(--game-accent)">
                  {t("avatarEditor.coins", { count: effectiveCoins })}
                </p>
              </>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            className="border-white/30 bg-white/5 text-white cursor-pointer font-semibold hover:bg-white/10 hover:text-white mr-5"
            onClick={() => onOpenChange(false)}
          >
            {t("avatarEditor.cancel")}
          </Button>
          <Button
            type="button"
            className="bg-(--game-accent) text-white cursor-pointer font-semibold hover:opacity-90"
            onClick={handleSave}
          >
            {t("avatarEditor.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
