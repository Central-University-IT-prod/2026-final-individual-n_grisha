import { useEffect, useRef, useState } from "react";
import type { Question as QuestionType } from "@/types/jeopardy";
import { useTranslation } from "react-i18next";
import useSound from "use-sound";
import { getVolume } from "@/lib/soundManager";
import thinkingUrl from "../../src/thinking.mp3";
import type { Player } from "@/types/player";
import { motion } from "framer-motion";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";

const TOTAL_SECONDS = 30;
const FADE_AT = 0.5;
const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type Props = {
  question: QuestionType;
  categoryTitle?: string;
  answeringPlayer: Player | null;
  answerResult?: "correct" | "wrong" | null;
  onClose?: () => void;
  onAnswer?: (playerId: string, answer: string) => void;
};


export function Question({ question, categoryTitle, answeringPlayer, answerResult, onClose, onAnswer }: Props) {
  const { t, i18n } = useTranslation();
  const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [play, { stop, sound }] = useSound(thinkingUrl, { volume: getVolume() });
  const fadingRef = useRef(false);
  const [inputValue, setInputValue] = useState("");

  const [devMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("devMode");
    return saved ? JSON.parse(saved) : false;
  });



  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      setInputValue(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (answerResult) {
      SpeechRecognition.stopListening();
      resetTranscript();
    }
    return () => {
      SpeechRecognition.stopListening();
    };
  }, [answerResult, resetTranscript]);

  function toggleListening() {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({
        continuous: true,
        language: currLanguage === "ru" ? "ru-RU" : "en-US",
      });
    }
  }

  useEffect(() => {
    play();
    return () => stop();
  }, [play, stop]);

  useEffect(() => {
    stop();

  }, [answeringPlayer, question.price]);


  useEffect(() => {
    if (timeLeft <= FADE_AT && sound && !fadingRef.current) {
      fadingRef.current = true;
      sound.fade(1, 0, FADE_AT * 1000);
    }
  }, [timeLeft, sound]);

  useEffect(() => {
    if (timeLeft <= 0) {
      onAnswer?.(answeringPlayer?.id ?? "0", "");
      onClose?.();
      return;
    }
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [timeLeft, answeringPlayer?.id, onAnswer, onClose]);

  useEffect(() => {
    if (!answerResult || !onClose) return;
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [answerResult, onClose]);

  const progress = timeLeft / TOTAL_SECONDS;
  const offset = CIRCUMFERENCE * (1 - progress);

  const timerColor =
    timeLeft > 10 ? "var(--game-timer-ok)" : timeLeft > 5 ? "var(--game-timer-warn)" : "var(--game-timer-danger)";

  return (
    <div className="game-board-bg relative flex h-full w-full flex-col rounded-[3rem] p-10 overflow-hidden">
      <div className="flex w-full items-start justify-between">
        {categoryTitle != null && (
          <div className="rounded-full bg-(--game-panel)/60 px-8 py-4">
            <span className="text-3xl font-bold text-white">
              {categoryTitle}
            </span>
          </div>
        )}
        {answeringPlayer == null && (
                 <div className="relative flex items-center justify-center">
                 <svg
                   width="100"
                   height="100"
                   viewBox="0 0 100 100"
                   className="-rotate-90"
                 >
                   <circle
                     cx="50"
                     cy="50"
                     r={RADIUS}
                     fill="none"
                     stroke="white"
                     strokeOpacity={0.15}
                     strokeWidth={6}
                   />
                   <circle
                     cx="50"
                     cy="50"
                     r={RADIUS}
                     fill="none"
                     stroke={timerColor}
                     strokeWidth={6}
                     strokeLinecap="round"
                     strokeDasharray={CIRCUMFERENCE}
                     strokeDashoffset={offset}
                     style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
                   />
                 </svg>
                 <span
                   className="absolute text-2xl font-bold tabular-nums"
                   style={{ color: timerColor, transition: "color 0.3s" }}
                 >
                   {timeLeft}
                 </span>
               </div>
        )}

 
      </div>

      <div className="mt-6 flex justify-center">
        <div className="rounded-full bg-(--game-accent) px-8 py-3">
          <span className="text-3xl font-extrabold text-(--game-accent-foreground) tabular-nums">
            {question.price}
          </span>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center px-12">
        <p className="text-center text-4xl font-bold leading-snug text-white">
          {question.text[currLanguage]}
        </p>
      </div>

      {answeringPlayer != null && !answerResult && (
        <form
          className="mt-auto flex items-center justify-center gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (inputValue.trim() && onAnswer) {
              SpeechRecognition.stopListening();
              onAnswer(answeringPlayer.id, inputValue.trim());
            }
          }}
        >
          <div className="relative w-full max-w-2xl">
            <input
              name="answer"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={t("question.yourAnswer", { name: answeringPlayer.name })}
              className="w-full rounded-full bg-(--game-panel)/60 border-2 border-white/20 px-8 py-4 pr-16 text-2xl font-bold text-white placeholder-white/40 outline-none focus:border-(--game-accent) transition-colors"
            />
            {browserSupportsSpeechRecognition && (
              <button
                type="button"
                onClick={toggleListening}
                className={`absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-3 transition-colors ${
                  listening
                    ? "bg-red-500 text-white animate-pulse"
                    : "bg-white/10 text-white/60 hover:bg-white/20 hover:text-white"
                }`}
                title={t("question.voiceInput")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </button>
            )}
          </div>
            <button
              type="submit"
              className="shrink-0 cursor-pointer rounded-full bg-(--game-accent) px-8 py-4 text-xl font-bold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
            >
            {t("question.submit")}
          </button>
        </form>
      )}

      {devMode && (
        <div className="mt-auto flex flex-col items-center gap-4">
          <span className="text-lg font-bold text-white/50">
            {question.answer[currLanguage]}
          </span>
        </div>
      )}

      {answerResult && onClose && (
        <div className="mt-auto flex flex-col items-center gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="text-center"
          >
            <span className="text-lg font-bold text-white/50">
              {t("question.correctAnswer")}
            </span>
            <motion.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
              className="mt-1 text-3xl font-extrabold text-(--game-accent)"
            >
              {question.answer[currLanguage]}
            </motion.p>
          </motion.div>
        </div>
      )}

    </div>
  );
}
