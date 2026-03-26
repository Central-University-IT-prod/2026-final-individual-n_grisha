import { useTranslation } from "react-i18next";
import { useState } from "react";
import type { Player } from "../types/player";
import { PlayerBar } from "../components/main/playerBar";
import { SavedPlayersBar } from "../components/main/savedPlayersBar";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import { validateGame } from "../lib/load";
import { getGamePack, getSelectedPackId } from "@/lib/gamePacksManager";
import gameJson from "../src/game.json";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Settings2Icon } from "lucide-react";
import { Settings } from "@/components/main/settings";
import { GameHistory } from "@/components/main/gameHistory";
import { GamePacksList } from "@/components/main/gamePacksList";
import { Host } from "@/components/host/host";
import {
  getWelcomeOnboardingStep,
  advanceWelcomeOnboarding,
  skipWelcomeOnboarding,
} from "@/lib/onboarding";

export function Welcome() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [players, setPlayers] = useState<Player[]>([]);
  const [welcomeStep, setWelcomeStep] = useState<number | null>(() =>
    getWelcomeOnboardingStep()
  );
  const [currPlayerinfo, setCurrPlayerinfo] = useState<string>("");
  const [savedPlayersRefresh, setSavedPlayersRefresh] = useState(0);
  const handleDeletePlayer = (playerId: string) => {
    setPlayers(players.filter((player) => player.id !== playerId));
  };

  const MAX_PLAYERS = 4;
  const alphabet = "ZMXNCVB";
  const hasInput = currPlayerinfo.trim().length > 0;
  const canAddMore = players.length < MAX_PLAYERS;

  const handleAddPlayer = () => {
    if (!hasInput || currPlayerinfo.length > 10 || players.length >= MAX_PLAYERS) {
      return;
    }
    setPlayers([
      ...players,
      {
        id: crypto.randomUUID(),
        name: String(currPlayerinfo),
        score: 0,
        coins: 0,
        answerKey: alphabet[players.length],
        hat: "",
        borderColor: "",
        backgroundColor: "grey",
        purchasedItems: [],
      },
    ]);
    setCurrPlayerinfo("")
  };

  const handleAddSavedPlayer = (saved: Player) => {
    setPlayers((prev) => {
      if (prev.length >= MAX_PLAYERS) return prev;
      return [
      ...prev,
      {
        id: saved.id,
        name: saved.name,
        score: 0,
        coins: saved.coins ?? 0,
        answerKey: alphabet[prev.length],
        hat: saved.hat ?? "",
        borderColor: saved.borderColor ?? "",
        backgroundColor: saved.backgroundColor ?? "grey",
        purchasedItems: saved.purchasedItems ?? [],
      },
    ];
    });
  };

  const StartGame = () => {
    localStorage.setItem("players", JSON.stringify(players));
    localStorage.setItem("currentRound", "0");
    localStorage.setItem("currentPlayerNumber", "0");
    localStorage.setItem("answeredQuestions", "[]");
    localStorage.setItem("catInBagBet", "null");
    localStorage.setItem("answerResult", "null");
    localStorage.setItem("selectedQuestion", "null");
    localStorage.setItem("answeringPlayer", "null");
    localStorage.setItem("visibleUpTo", "-1");
    localStorage.setItem("gameInSession", "false");
    const packId = getSelectedPackId();
    const pack = getGamePack(packId);
    const hasRounds = pack?.rounds && Array.isArray(pack.rounds) && pack.rounds.length >= 2;
    const dataToValidate = hasRounds ? pack : gameJson;
    try {
      validateGame(dataToValidate);
      navigate("/game");
    } catch {
      alert("Invalid game file");
    }
  }



  return (
    <main className="game-bg flex min-h-screen w-full flex-col">
      <header className="pt-10 pb-6 text-center flex flex-row">
        <div className="flex flex-col items-center justify-center flex-1">
          <h1 className="font-sn-pro text-3xl font-bold tracking-[0.35em] text-(--game-accent) drop-shadow-[0_0_16px_rgba(184,150,0,0.35)] md:text-6xl">
            {t("welcome.title").toUpperCase()}
          </h1>
          <p className="mt-2 font-sans text-sm font-medium tracking-widest text-white/60">
            {t("welcome.addContestants")}
          </p>
        </div>
      </header>

      <section className="flex flex-1 flex-col items-center px-4 min-h-0 w-full">
        <motion.div
          className={`w-full max-w-md rounded-xl border px-6 py-6 shadow-[0_0_24px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-all duration-300 ${
            welcomeStep === 0 || welcomeStep === 4
              ? "border-(--game-accent) bg-black/20 ring-2 ring-(--game-accent) ring-offset-2 ring-offset-(--game-bg,transparent) shadow-[0_0_32px_rgba(184,150,0,0.25)]"
              : "border-(--game-accent) bg-black/20"
          }`}
        >
          <div
            className={
              welcomeStep === 0
                ? "rounded-lg ring-2 ring-(--game-accent)/70 ring-offset-2 ring-offset-black/20 -m-1 p-1 transition-all"
                : ""
            }
          >
            <label className="mb-2 block font-sans text-sm font-semibold uppercase tracking-wider text-(--game-accent)">
              {t("welcome.contestantName")}
            </label>
            <input
            type="text"
            placeholder={t("welcome.enterNamePlaceholder")}
            value={currPlayerinfo}
            onChange={(e) => setCurrPlayerinfo(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddPlayer()}
            className="mb-4 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 font-sans text-lg text-white placeholder:text-white/40 focus:border-(--game-accent)/70 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-(--game-accent)/30"
          />
          <button
            type="button"
            onClick={handleAddPlayer}
            disabled={!hasInput || !canAddMore}
            className={`w-full rounded-lg border px-6 py-3 font-sans text-lg font-bold uppercase tracking-wider transition active:translate-y-0.5 ${
              hasInput && canAddMore
                ? "cursor-pointer border-(--game-accent-hover) bg-(--game-accent) text-(--game-accent-foreground) shadow-[0_4px_0_var(--game-accent-shadow)] hover:opacity-90 active:shadow-[0_2px_0_var(--game-accent-shadow)]"
                : "cursor-not-allowed border-(--game-accent)/60 bg-(--game-accent)/70 text-(--game-accent-foreground) shadow-[0_4px_0_var(--game-accent-shadow-disabled)] opacity-70"
            }`}
          >
            {t("welcome.addPlayer")}
          </button>
          </div>
          <div
            className={
              welcomeStep === 4
                ? "mt-5 rounded-lg ring-2 ring-(--game-accent)/70 ring-offset-2 ring-offset-black/20 -m-1 p-1"
                : "mt-5"
            }
          >
          <button
            type="button"
            disabled={players.length < 2}
            onClick={StartGame}
            className={`w-full rounded-lg border px-6 py-3 font-sans text-lg font-bold uppercase tracking-wider transition ${
              players.length >= 2
                ? "cursor-pointer border-(--game-welcome-btn) bg-(--game-welcome-btn) text-white shadow-[0_4px_0_var(--game-welcome-btn-shadow)] hover:bg-(--game-welcome-btn-hover) active:translate-y-0.5 active:shadow-[0_2px_0_var(--game-welcome-btn-shadow)]"
                : "translate-y-0.5 cursor-not-allowed border-(--game-welcome-btn-disabled)/60 bg-(--game-welcome-btn-disabled)/80 text-white/70 shadow-[0_2px_0_var(--game-welcome-btn-shadow)]"
            }`}
          >
            {t("welcome.startGame")}
          </button>
          </div>
        </motion.div>

        <div
          className={`mt-8 w-full max-w-4xl flex-1 px-2 pb-6 transition-all duration-300 ${
            welcomeStep === 1
              ? "rounded-xl ring-2 ring-(--game-accent) ring-offset-2 ring-offset-(--game-bg,transparent) -m-2 p-2 shadow-[0_0_24px_rgba(184,150,0,0.2)]"
              : ""
          }`}
        >
          {players.length > 0 && (
            <>
              <h2 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wider text-white/55">
                {t("welcome.contestantsCount", { count: players.length })}
              </h2>
              <PlayerBar
                players={players}
                onDelete={handleDeletePlayer}
                onUpdatePlayer={(p) =>
                  setPlayers((prev) =>
                    prev.map((x) => (x.id === p.id ? p : x))
                  )
                }
                onSave={() => setSavedPlayersRefresh((r) => r + 1)}
              />
            </>
          )}
        </div>

        <div
          className={`mt-8 w-full max-w-4xl transition-all duration-300 ${
            welcomeStep === 2
              ? "rounded-xl ring-2 ring-(--game-accent) ring-offset-2 ring-offset-(--game-bg,transparent) -m-2 p-2 shadow-[0_0_24px_rgba(184,150,0,0.2)]"
              : ""
          }`}
        >
          <GamePacksList />
        </div>
        


        <section className="mt-10 w-full max-w-2xl px-2 pb-24">
          <GameHistory />
        </section>
      </section>

      <aside
        className={`fixed right-4 top-32 z-10 hidden w-52 rounded-lg border py-4 pl-3 pr-4 shadow-lg backdrop-blur-sm lg:block transition-all duration-300 ${
          welcomeStep === 3
            ? "border-(--game-accent) bg-(--game-panel)/95 ring-2 ring-(--game-accent) ring-offset-2 ring-offset-transparent shadow-[0_0_24px_rgba(184,150,0,0.25)]"
            : "border-(--game-accent)/20 bg-(--game-panel)/95"
        }`}
      >
        <SavedPlayersBar
          players={players}
          onAdd={handleAddSavedPlayer}
          maxPlayers={MAX_PLAYERS}
          refreshTrigger={savedPlayersRefresh}
          onSave={() => setSavedPlayersRefresh((r) => r + 1)}
          onUpdatePlayer={(p) =>
            setPlayers((prev) => prev.map((x) => (x.id === p.id ? p : x)))
          }
        />
      </aside>

      {welcomeStep !== null && (
        <Host
          visible
          isOnboarding
          responseType="onboarding"
          onboardingStep={welcomeStep}
          onboardingScreen="welcome"
          onNext={() => {
            advanceWelcomeOnboarding();
            setWelcomeStep(getWelcomeOnboardingStep());
          }}
          onSkip={() => {
            skipWelcomeOnboarding();
            setWelcomeStep(null);
          }}
        />
      )}

      <Dialog>
          <DialogTrigger className="fixed bottom-5 right-5 z-10 flex items-center justify-center rounded-lg p-2.5 text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-(--game-accent)/50">
            <Settings2Icon className="size-6" aria-hidden />
          </DialogTrigger>
          <DialogContent className="border-(--game-accent)/40 bg-(--game-panel)/95 shadow-[0_0_32px_rgba(0,0,0,0.5)] backdrop-blur-xl w-[min(calc(100vw-2rem),32rem)] sm:w-[min(calc(100vw-3rem),48rem)] sm:max-w-[48rem] p-8 [--ring-color:var(--game-accent)] **:data-[slot=dialog-close]:text-white **:data-[slot=dialog-close]:hover:bg-white/10 **:data-[slot=dialog-close]:rounded-md **:data-[slot=dialog-close]:focus:ring-(--game-accent)/50">
            <DialogHeader className="space-y-1 pr-8">
              <DialogTitle className="font-sn-pro text-(--game-accent) text-xl tracking-wide">
                {t("welcome.settings")}
              </DialogTitle>
              <DialogDescription className="text-sm text-white/60">
                {t("settings.description")}
              </DialogDescription>
            </DialogHeader>
            <Settings />
          </DialogContent>
      </Dialog>
    </main>
  );
}

