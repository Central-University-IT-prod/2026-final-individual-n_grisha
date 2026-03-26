import type { Player } from "@/types/player";
import { User } from "lucide-react";
import fezImg from "@/src/hats/classicFedora.png";

type AvatarProps = {
  player: Player;
  onEdit?: () => void;
};

export function Avatar({ player, onEdit }: AvatarProps) {
  const bg = player.backgroundColor ?? "grey";
  const borderColor = player.borderColor ?? undefined;
  const hatSrc = player.hat?.trim() || fezImg;

  const content = (
    <div
      className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full"
      style={{
        backgroundColor: bg,
        ...(borderColor ? { border: `2px solid ${borderColor}` } : {}),
      }}
    >
      <User
        className="size-8 text-gray-600"
        strokeWidth={2}
        aria-hidden
      />
      {hatSrc && (
        <img
          src={hatSrc}
          alt=""
          className="pointer-events-none absolute left-1/2 top-0 size-8 -translate-x-[55%] translate-y-[-10%] object-contain w-5"
          aria-hidden
        />
      )}
    </div>
  );

  if (onEdit) {
    return (
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-(--game-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
        aria-label="Edit avatar"
      >
        {content}
      </button>
    );
  }

  return content;
}