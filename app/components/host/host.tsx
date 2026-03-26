import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import hostImg from "@/src/host.png";
import { getHostMessage } from "@/lib/hostMessages";

export type HostResponseType =
  | "correct"
  | "wrong"
  | "welcome"
  | "question"
  | "final"
  | "onboarding"
  | "catInBag"
  | "auction"
  | "gameStart"
  | "roundChange";

type HostProps = {
  visible: boolean;
  isOnboarding: boolean;
  responseType: HostResponseType;
  onboardingStep?: number;
  onboardingScreen?: "welcome" | "game";
  onNext?: () => void;
  onSkip?: () => void;
};

export function Host({
  visible,
  isOnboarding,
  responseType,
  onboardingStep = 0,
  onboardingScreen = "welcome",
  onNext,
  onSkip,
}: HostProps) {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language === "ru-RU" || i18n.language?.startsWith("ru") ? "ru" : "en") as "en" | "ru";

  const message = useMemo(() => {
    if (isOnboarding) {
      return t(`onboarding.${onboardingScreen}.step${onboardingStep}`);
    }
    return getHostMessage(responseType, lang);
  }, [isOnboarding, onboardingScreen, onboardingStep, responseType, visible, t, lang]);

  return (
    <dialog
      open={visible}
      className="m-0 max-h-none max-w-none border-0 bg-transparent p-0 backdrop:bg-transparent"
      aria-labelledby="host-message"
    >
      <div className="pointer-events-none fixed inset-0 z-40 flex items-end justify-center pb-6 sm:justify-start sm:pl-8 sm:pb-8">
        <AnimatePresence>
          {visible && (
            <motion.div
              role="dialog"
              initial={{ y: 120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 120, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="pointer-events-auto flex flex-col gap-4 rounded-2xl border-2 border-(--game-accent)/30 bg-(--game-panel)/95 px-5 py-4 shadow-xl backdrop-blur-sm"
            >
              <div className="flex items-center gap-4">
                <div className="size-14 shrink-0 overflow-hidden rounded-full bg-(--game-accent)/20 ring-2 ring-(--game-accent)/50">
                  <img
                    src={hostImg}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-semibold text-(--game-accent)">
                    {t("host.name")}
                  </span>
                  <p
                    id="host-message"
                    className="max-w-sm text-base font-medium text-white sm:text-lg"
                  >
                    {message}
                  </p>
                </div>
              </div>
              {isOnboarding && (onNext || onSkip) && (
                <div className="flex justify-end gap-2">
                  {onSkip && (
                    <button
                      type="button"
                      onClick={onSkip}
                      className="rounded-lg cursor-pointer px-4 py-2 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
                    >
                      {t("onboarding.skip")}
                    </button>
                  )}
                  {onNext && (
                    <button
                      type="button"
                      onClick={onNext}
                      className="rounded-lg border cursor-pointer border-(--game-accent)/60 bg-(--game-accent)/80 px-4 py-2 text-sm font-bold text-(--game-accent-foreground) transition hover:bg-(--game-accent) active:translate-y-0.5"
                    >
                      {t("onboarding.next")}
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </dialog>
  );
}
