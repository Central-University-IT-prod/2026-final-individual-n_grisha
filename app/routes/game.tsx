import { useEffect, useMemo, useState } from "react";
import { validateGame } from "@/lib/load";
import { getGamePack, getSelectedPackId } from "@/lib/gamePacksManager";
import gameJson from "../src/game.json";
import i18n from "@/i18n";
import useSound from "use-sound";
import { getVolume } from "@/lib/soundManager";
import boardfillUrl from "../src/boardfill.mp3";
import { GamePlayersBar } from "../components/gameComponents/GamePlayersBar";
import type { Question as QuestionType, CatInBagQuestion } from "@/types/jeopardy";
import type { Player } from "@/types/player";
import { AnimatePresence, motion } from "framer-motion";
import { Question } from "@/components/questions/question";
import { useTranslation } from "react-i18next";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CatInTheBag } from "@/components/questions/CatInTheBag";
import { Auction } from "@/components/questions/auction";
import { RoundResults } from "@/components/RoundResults/RoundResults";
import { Host, type HostResponseType } from "@/components/host/host";
import {
  getGameOnboardingStep,
  advanceGameOnboarding,
  skipGameOnboarding,
} from "@/lib/onboarding";
import { isAnswerCorrect } from "@/lib/answerCheck";
import catInBagSoundUrl from "../src/meow.mp3";

const STAGGER_MS = 350;
const TOTAL_CATEGORIES = 6;

export function meta() {
  return [
    { title: "Game" },
    { name: "description", content: "Jeopardy game" },
  ];
}

export default function Game() {
  const game = useMemo(() => {
    const packId = getSelectedPackId();
    const pack = getGamePack(packId);
    const hasRounds = pack?.rounds && Array.isArray(pack.rounds) && pack.rounds.length >= 2;
    const data = hasRounds ? pack : (gameJson as unknown);
    return validateGame(data);
  }, []);
  const [currentRound, setCurrentRound] = useState(() => {
    const saved = localStorage.getItem("currentRound");
    return saved ? Number(saved) : 0;
  });

  const { t } = useTranslation();
  const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";
  const round = game.rounds[currentRound];
  const [devMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("devMode");
    return saved ? JSON.parse(saved) : false;
  });


  const [players, setPlayers] = useState<Player[]>(() =>
    JSON.parse(localStorage.getItem("players") || "[]")
  );
  const [currentPlayerNumber, setCurrentPlayerNumber] = useState(() => {
    const saved = localStorage.getItem("currentPlayerNumber");
    return saved ? Number(saved) : 0;
  });
  const [selectedQuestion, setSelectedQuestion] = useState<{
    question: QuestionType | CatInBagQuestion;
    categoryTitle: string;
    slotId: string;
    isCatInBag: boolean;
    isAuction: boolean;
  } | null>(null);
  const [answeringPlayer, setAnsweringPlayer] = useState<Player | null>(null);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<string>>(() => {
    const saved = localStorage.getItem("answeredQuestions");
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [answerResult, setAnswerResult] = useState<"correct" | "wrong" | null>(null);
  const [catInBagBet, setCatInBagBet] = useState<number | null>(null);

  const gameInSession = useMemo(() => answeredQuestions.size > 0, []);
  const [visibleUpTo, setVisibleUpTo] = useState(gameInSession ? TOTAL_CATEGORIES : -1);
  const [barHidden, setBarHidden] = useState(gameInSession ? false : true);
  const [play] = useSound(boardfillUrl, { volume: getVolume() });
  const [playCatInBagSound] = useSound(catInBagSoundUrl, { volume: getVolume() });

  function updatePlayers(updated: Player[]) {
    setPlayers(updated);
    localStorage.setItem("players", JSON.stringify(updated));
  }

  function handleAnswer(playerId: string, answer: string) {
    if (!selectedQuestion) return;

    const correctAnswer = selectedQuestion.question.answer[currLanguage];
    const isCorrect = isAnswerCorrect(answer, correctAnswer);
    const price = (selectedQuestion.isCatInBag || selectedQuestion.isAuction)
      ? (catInBagBet ?? selectedQuestion.question.price)
      : selectedQuestion.question.price;

    const updated = players.map((p) =>
      p.id === playerId
        ? { ...p, score: p.score + (isCorrect ? price : -price) }
        : p
    );
    updatePlayers(updated);

    const newAnswered = new Set(answeredQuestions).add(selectedQuestion.slotId);
    setAnsweredQuestions(newAnswered);
    localStorage.setItem("answeredQuestions", JSON.stringify(Array.from(newAnswered)));

    if (
      selectedQuestion.isCatInBag &&
      isCorrect &&
      answeringPlayer &&
      catInBagBet !== null
    ) {
      const maxBet = currentRound === 0 ? 500 : 1000;
      if (catInBagBet === maxBet) {
        const key = "catInBagMaxBetCorrect";
        const raw = localStorage.getItem(key);
        const counts: Record<string, number> = raw ? JSON.parse(raw) : {};
        counts[answeringPlayer.id] = (counts[answeringPlayer.id] ?? 0) + 1;
        localStorage.setItem(key, JSON.stringify(counts));
      }
    }

    if (!isCorrect) {
      const key = "playerMistakes";
      const raw = localStorage.getItem(key);
      const counts: Record<string, number> = raw ? JSON.parse(raw) : {};
      counts[playerId] = (counts[playerId] ?? 0) + 1;
      localStorage.setItem(key, JSON.stringify(counts));
    }

    setAnswerResult(isCorrect ? "correct" : "wrong");
  }

  const roundQuestionIds = useMemo(
    () => round.categories.flatMap((c) => c.questions.map((q) => q.id)),
    [round]
  );

  const allRoundAnswered =
    roundQuestionIds.length > 0 &&
    roundQuestionIds.every((id) => answeredQuestions.has(id));

  const [showResults, setShowResults] = useState(false);
  const [gameStep, setGameStep] = useState<number | null>(() =>
    getGameOnboardingStep()
  );
  const [hostEvent, setHostEvent] = useState<HostResponseType | null>(null);

  const HOST_DISPLAY_MS = 4000;

  useEffect(() => {
    if (!allRoundAnswered || showResults) return;
    const timer = setTimeout(() => setShowResults(true), 800);
    return () => clearTimeout(timer);
  }, [allRoundAnswered, showResults]);

  useEffect(() => {
    if (gameStep !== null) return;
    if (!showResults) return;
    setHostEvent("roundChange");
    const t = setTimeout(() => setHostEvent(null), HOST_DISPLAY_MS);
    return () => clearTimeout(t);
  }, [showResults, gameStep]);

  useEffect(() => {
    if (gameStep !== null) return;
    if (gameInSession) return;
    if (visibleUpTo < 0) return;
    setHostEvent("gameStart");
    const t = setTimeout(() => setHostEvent(null), HOST_DISPLAY_MS);
    return () => clearTimeout(t);
  }, [visibleUpTo, gameInSession, gameStep]);

  useEffect(() => {
    if (gameStep !== null) return;
    if (answerResult === "correct" || answerResult === "wrong") return;
    if (!selectedQuestion) return;
    if (selectedQuestion.isCatInBag) {
      if (catInBagBet === null) setHostEvent("catInBag");
      else setHostEvent(null);
    } else if (selectedQuestion.isAuction) {
      if (answeringPlayer === null) setHostEvent("auction");
      else setHostEvent(null);
    } else {
      if (answeringPlayer === null) setHostEvent("question");
      else setHostEvent(null);
    }
  }, [selectedQuestion, catInBagBet, answeringPlayer, answerResult, gameStep]);

  useEffect(() => {
    if (gameStep !== null) return;
    if (answerResult === "correct") setHostEvent("correct");
    else if (answerResult === "wrong") setHostEvent("wrong");
  }, [answerResult, gameStep]);

  useEffect(() => {
    if (!selectedQuestion && hostEvent && (hostEvent === "correct" || hostEvent === "wrong" || hostEvent === "question" || hostEvent === "catInBag" || hostEvent === "auction")) {
      setHostEvent(null);
    }
  }, [selectedQuestion, hostEvent]);

  function handleNextRound() {
    const nextRound = currentRound + 1;
    if (nextRound >= game.rounds.length) {
      window.location.href = "/final";
      return;
    }
    setCurrentRound(nextRound);
    localStorage.setItem("currentRound", String(nextRound));
    setSelectedQuestion(null);
    setAnsweringPlayer(null);
    setAnswerResult(null);
    setCatInBagBet(null);
    setShowResults(false);
    setVisibleUpTo(-1);
    setTimeout(() => {
      play();
      setVisibleUpTo(0);
    }, 300);
  }

  function handleCloseQuestion() {
    let nextPlayer = currentPlayerNumber;
    if (selectedQuestion?.isAuction && answeringPlayer) {
      const idx = players.findIndex((p) => p.id === answeringPlayer.id);
      if (idx !== -1) nextPlayer = idx;
    } else if (answerResult === "correct" && answeringPlayer) {
      const idx = players.findIndex((p) => p.id === answeringPlayer.id);
      if (idx !== -1) nextPlayer = idx;
    } else if (answerResult === "wrong") {
      nextPlayer = (currentPlayerNumber + 1) % players.length;
    }
    setCurrentPlayerNumber(nextPlayer);
    localStorage.setItem("currentPlayerNumber", String(nextPlayer));
    setSelectedQuestion(null);
    setAnsweringPlayer(null);
    setAnswerResult(null);
    setCatInBagBet(null);
  }

  function handleCatInBagReady(selectedPlayer: Player, betAmount: number) {
    setAnsweringPlayer(selectedPlayer);
    setCatInBagBet(betAmount);
  }

  useEffect(() => {
    if (!selectedQuestion || selectedQuestion.isCatInBag || selectedQuestion.isAuction) return;

    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const isTyping =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;
      if (isTyping) return;

      const matched = players.find(
        (p) => p.answerKey.toLowerCase() === e.key.toLowerCase()
      );
      if (matched && answeringPlayer === null) {
        setAnsweringPlayer(matched);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedQuestion, players, answeringPlayer]);


  useEffect(() => {
    if (gameInSession) return;
    play();
    setVisibleUpTo(0);
  }, [play, gameInSession]);

  useEffect(() => {
    if (visibleUpTo < 0 || visibleUpTo >= TOTAL_CATEGORIES) return;
    if (visibleUpTo === TOTAL_CATEGORIES - 1) {
      setBarHidden(false);
    } else {
      setBarHidden(true);
    }
    const t = setTimeout(() => setVisibleUpTo((n) => n + 1), STAGGER_MS);
    return () => clearTimeout(t);
  }, [visibleUpTo]);




  const handleOnboardingNext = () => {
    advanceGameOnboarding();
    setGameStep(getGameOnboardingStep());
  };

  const handleOnboardingSkip = () => {
    skipGameOnboarding();
    setGameStep(null);
  };

  const showOnboardingHost = gameStep !== null;
  const showGameHost = gameStep === null && hostEvent !== null;

  return (
    <main className="game-bg flex h-screen overflow-hidden w-full flex-col text-white p-6">
      {showOnboardingHost && (
        <Host
          visible
          isOnboarding
          responseType="onboarding"
          onboardingStep={gameStep ?? 0}
          onboardingScreen="game"
          onNext={handleOnboardingNext}
          onSkip={handleOnboardingSkip}
        />
      )}
      {showGameHost && (
        <Host
          visible
          isOnboarding={false}
          responseType={hostEvent!}
        />
      )}

      <h1 className="mb-6 text-center text-2xl font-bold text-(--game-accent)">
        {game.title[currLanguage]}
      </h1>
      <h1 className="mb-6 text-center text-2xl font-bold text-(--game-accent)">
        {t("game.round")} {currentRound + 1} / 2
      </h1>

      <AnimatePresence mode="wait">
        {showResults ? (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="min-h-0 flex-1 w-full flex flex-col"
          >
            <RoundResults
              players={players}
              currentRound={currentRound}
              totalRounds={game.rounds.length}
              onNextRound={handleNextRound}
            />
          </motion.div>
        ) : selectedQuestion ? (
          <motion.div
            key="question"
            initial={{ opacity: 0, y: "-30%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="min-h-0 flex-1 w-full flex flex-col"
          >
            {selectedQuestion.isCatInBag ? (
              <CatInTheBag
                question={selectedQuestion.question}
                categoryTitle={selectedQuestion.categoryTitle}
                players={players}
                openerPlayer={players[currentPlayerNumber] ?? players[0]}
                answeringPlayer={answeringPlayer}
                answerResult={answerResult}
                onAnswer={handleAnswer}
                onClose={handleCloseQuestion}
                onReady={handleCatInBagReady}
                round={currentRound}
              />
            ) : selectedQuestion.isAuction ? (
              <Auction
                question={selectedQuestion.question}
                categoryTitle={selectedQuestion.categoryTitle}
                players={players}
                openerPlayer={players[currentPlayerNumber] ?? players[0]}
                answeringPlayer={answeringPlayer}
                answerResult={answerResult}
                onAnswer={handleAnswer}
                onClose={handleCloseQuestion}
                onReady={handleCatInBagReady}
                round={currentRound}
              />
            ) : (
              <Question
                question={selectedQuestion.question as QuestionType}
                categoryTitle={selectedQuestion.categoryTitle}
                answeringPlayer={answeringPlayer}
                answerResult={answerResult}
                onAnswer={handleAnswer}
                onClose={handleCloseQuestion}
              />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="board"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={`flex w-full h-full flex-col gap-2 transition-all duration-300 ${
              gameStep !== null && gameStep <= 2
                ? "rounded-xl ring-2 ring-(--game-accent) ring-offset-2 ring-offset-(--game-bg,transparent) -m-2 p-2 shadow-[0_0_24px_rgba(184,150,0,0.2)]"
                : ""
            }`}
          >
            {round.categories.map((category, catIdx) => {
              const lineVisible = visibleUpTo >= catIdx;
              return (
                <div key={catIdx} className="flex w-full flex-row items-center gap-2">
                  <div className="game-board-bg min-w-[400px] rounded-full font-bold text-3xl p-6 flex items-center mr-4">
                    <span
                      className={`transition-opacity duration-200 ${lineVisible ? "opacity-100" : "opacity-0"
                        }`}
                    >
                      {category.title[currLanguage]}
                    </span>
                  </div>
                  {category.questions.map((question) => {
                    const isAnswered = answeredQuestions.has(question.id);
                    const isCatInBag = !!game.catInBagPlacements?.[question.id];
                    const isAuction = game.auctionPlacementIds?.has(question.id) ?? false;
                    const cell = (
                      <motion.div
                        key={question.id}
                        layout
                        className={`w-full rounded-4xl font-bold text-2xl p-6 flex items-center justify-center mr-2 transition-colors duration-200 ${
                          isAnswered
                            ? "game-board-bg-answered cursor-default"
                            : "game-board-bg cursor-pointer hover:bg-(--game-accent)!"
                        } ${devMode && (isCatInBag || isAuction) ? "border-2 border-dashed border-(--game-accent)" : ""}`}
                        onClick={() => {
                          if (isAnswered) return;
                          if (isCatInBag) {
                            playCatInBagSound();
                            const catInBagQuestion = game.catInBagPlacements[question.id];
                            setSelectedQuestion({
                              question: catInBagQuestion,
                              categoryTitle: catInBagQuestion.category[currLanguage],
                              slotId: question.id,
                              isCatInBag: true,
                              isAuction: false,
                            });
                          } else if (isAuction) {
                            setSelectedQuestion({
                              question,
                              categoryTitle: category.title[currLanguage],
                              slotId: question.id,
                              isCatInBag: false,
                              isAuction: true,
                            });
                          } else {
                            setSelectedQuestion({
                              question,
                              categoryTitle: category.title[currLanguage],
                              slotId: question.id,
                              isCatInBag: false,
                              isAuction: false,
                            });
                          }
                        }}
                      >
                        <span
                          className={`transition-opacity duration-200 ${
                            lineVisible
                              ? isAnswered
                                ? "opacity-20 line-through"
                                : "opacity-100"
                              : "opacity-0"
                          }`}
                        >
                          {question.price}
                        </span>
                      </motion.div>
                    );
                    return devMode && isCatInBag ? (
                      <Tooltip key={question.id}>
                        <TooltipTrigger asChild>{cell}</TooltipTrigger>
                        <TooltipContent>
                          {currLanguage === "ru" ? "Кот в мешке 🐈" : "Cat in the bag 🐈"}
                        </TooltipContent>
                      </Tooltip>
                    ) : devMode && isAuction ? (
                      <Tooltip key={question.id}>
                        <TooltipTrigger asChild>{cell}</TooltipTrigger>
                        <TooltipContent>
                          {currLanguage === "ru" ? "Аукцион 🔨" : "Auction 🔨"}
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      cell
                    );
                  })}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={`w-full justify-center flex transition-all duration-500 ease ${
          (barHidden && gameStep !== 3) || selectedQuestion?.isAuction || showResults ? "translate-y-[120%]" : "translate-y-0"
        } ${
          gameStep === 3 && !selectedQuestion && !showResults
            ? "rounded-xl ring-2 ring-(--game-accent) ring-offset-2 ring-offset-(--game-bg,transparent) -mx-2 p-2 shadow-[0_0_24px_rgba(184,150,0,0.25)]"
            : ""
        }`}
      >
        <GamePlayersBar
          players={players}
          currentPlayerNumber={currentPlayerNumber}
          answeringPlayer={answeringPlayer}
          answerResult={answerResult}
          onUpdatePlayer={
            devMode
              ? (p) =>
                  updatePlayers(
                    players.map((x) => (x.id === p.id ? p : x))
                  )
              : undefined
          }
          onSkipToNextRound={devMode ? handleNextRound : undefined}
        />
      </div>
    </main>
  );
}
