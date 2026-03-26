import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";

interface KeyProps {
  keyValue: string;
  onPress?: (keyValue: string) => void;
}

export function Key({ keyValue, onPress }: KeyProps) {
  const { t } = useTranslation();
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!onPress) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === keyValue) {
        setPressed(true);
        onPress(keyValue);
      }
    };
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === keyValue) setPressed(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [keyValue, onPress]);

  const handleClick = () => {
    if (onPress) onPress(keyValue);
  };

  return (
    <Tooltip>
      <TooltipTrigger>
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-md border-2 font-bold text-2xl font-mono transition-colors ${
            pressed
              ? "bg-amber-200 border-amber-400 text-amber-900"
              : "bg-white border-gray-300 text-black"
          }`}
          role="button"
          tabIndex={0}
          onClick={handleClick}
          onMouseDown={() => setPressed(true)}
          onMouseUp={() => setPressed(false)}
          onMouseLeave={() => setPressed(false)}
          style={{ cursor: onPress ? "pointer" : "default" }}
        >
          {keyValue}
        </div>
      </TooltipTrigger>
      <TooltipContent className="bg-white text-black">
        <p>{t("playerBar.keyDescription")}</p>
      </TooltipContent>
    </Tooltip>
  );
}
