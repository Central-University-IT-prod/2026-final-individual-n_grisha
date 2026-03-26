import type { Question } from "@/types/jeopardy";
import { useTranslation } from "react-i18next";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type QuestionInputProps = {
  question: Question;
  currLanguage: "en" | "ru";
  onChangeQuestionText: (text: string) => void;
  onChangeQuestionAnswer: (answer: string) => void;
  onSave?: () => void;
};

export function QuestionInput({
  question,
  currLanguage,
  onChangeQuestionText,
  onChangeQuestionAnswer,
  onSave,
}: QuestionInputProps) {
  const { t } = useTranslation();
  const hasQuestion = !!question.text[currLanguage]?.trim();

  const questionCell = (
    <div className="game-board-bg flex w-full min-w-0 flex-1 items-center justify-center rounded-4xl p-6 font-bold text-2xl text-white">
      <span className="mr-2 shrink-0 tabular-nums text-white/80">
        {question.price}
      </span>
      <input
        type="text"
        autoFocus
        placeholder={t("editor.questionTextPlaceholder")}
        value={question.text[currLanguage]}
        onChange={(e) => onChangeQuestionText(e.target.value)}
        className="min-w-0 flex-1 border-none bg-transparent p-0 text-center font-bold text-2xl text-white outline-none placeholder-white/50 focus:outline-none focus:ring-0"
      />
    </div>
  );

  return (
    <div className="flex w-full flex-1 flex-col gap-2">
      {hasQuestion ? (
        questionCell
      ) : (
        <Tooltip>
          <TooltipTrigger asChild>{questionCell}</TooltipTrigger>
          <TooltipContent>{t("editor.emptyQuestionTooltip")}</TooltipContent>
        </Tooltip>
      )}
      <div className="game-board-bg flex w-full min-w-0 flex-1 items-center justify-center rounded-4xl p-4 font-bold text-xl text-white">
        <input
          type="text"
          placeholder={t("editor.answerPlaceholder")}
          value={question.answer[currLanguage]}
          onChange={(e) => onChangeQuestionAnswer(e.target.value)}
          className="min-w-0 flex-1 border-none bg-transparent p-0 text-center font-bold text-xl text-white outline-none placeholder-white/50 focus:outline-none focus:ring-0"
        />
      </div>
      {onSave && (
        <button
          type="button"
          onClick={onSave}
          className="cursor-pointer rounded-full bg-(--game-accent) px-8 py-4 text-xl font-bold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
        >
          {t("editor.save")}
        </button>
      )}
    </div>
  );
}
