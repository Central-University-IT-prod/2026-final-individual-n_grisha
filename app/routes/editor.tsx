import { useEffect, useState } from "react";
import { createEmptyGame, EDITOR_GAME_KEY, exportGameAsJson, saveEditorGame } from "@/lib/editorGame";
import type { JeopardyPack } from "@/types/jeopardy";
import { useTranslation } from "react-i18next";
import { QuestionInput } from "@/components/editor/QuestionInput";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";

export function meta() {
    return [
        { title: "Editor" },
        { name: "description", content: "Editor" },
    ];
}

export default function Editor() {
    const { t, i18n } = useTranslation();
    const currLanguage = (i18n.language === "ru-RU" ? "ru" : "en") as "en" | "ru";
    const [curreRound, setCurreRound] = useState(0);
    const [selectedQuestion, setSelectedQuestion] = useState<{
        catIndex: number;
        questionIndex: number;
    } | null>(null);
    const [selectedCatInBagQuestion, setSelectedCatInBagQuestion] = useState<number | null>(null);

    const [game, setGame] = useState<JeopardyPack>(() => {
        const existing = localStorage.getItem(EDITOR_GAME_KEY);
        if (!existing) {
            const emptyGame = createEmptyGame();
            localStorage.setItem(EDITOR_GAME_KEY, JSON.stringify(emptyGame));
            return emptyGame;
        }
        return JSON.parse(existing);
    });

    useEffect(() => {
        saveEditorGame(game);
    }, [game]);

    function handleGameTitleChange(value: string) {
        setGame((prev) => {
            const next = JSON.parse(JSON.stringify(prev)) as JeopardyPack;
            next.title[currLanguage] = value;
            return next;
        });
    }

    function handleCategoryTitleChange(value: string, catIndex: number) {
        setGame((prev) => {
            const next = JSON.parse(JSON.stringify(prev)) as JeopardyPack;
            next.rounds[curreRound].categories[catIndex].title[currLanguage] = value;
            return next;
        });
    }

    function handleQuestionTextChange(value: string, catIndex: number, questionIndex: number) {
        setGame((prev) => {
            const next = JSON.parse(JSON.stringify(prev)) as JeopardyPack;
            next.rounds[curreRound].categories[catIndex].questions[questionIndex].text[currLanguage] = value;
            return next;
        });
    }

    function handleQuestionAnswerChange(value: string, catIndex: number, questionIndex: number) {
        setGame((prev) => {
            const next = JSON.parse(JSON.stringify(prev)) as JeopardyPack;
            next.rounds[curreRound].categories[catIndex].questions[questionIndex].answer[currLanguage] = value;
            return next;
        });
    }

    function handleCatInBagCategoryTitleChange(value: string) {
        setGame((prev) => {
            const next = JSON.parse(JSON.stringify(prev)) as JeopardyPack;
            next.catInBagCategory.title[currLanguage] = value;
            return next;
        });
    }

    function handleCatInBagQuestionChange(
        questionIndex: number,
        field: "category" | "text" | "answer",
        value: string
    ) {
        setGame((prev) => {
            const next = JSON.parse(JSON.stringify(prev)) as JeopardyPack;
            const q = next.catInBagCategory.questions[questionIndex];
            if (!q[field]) q[field] = { en: "", ru: "" };
            q[field][currLanguage] = value;
            return next;
        });
    }

    function handleFinalQuestionChange(field: "category" | "text" | "answer", value: string) {
        setGame((prev) => {
            const next = JSON.parse(JSON.stringify(prev)) as JeopardyPack;
            next.finalQuestion[field][currLanguage] = value;
            return next;
        });
    }

    function handleExport() {
        const result = exportGameAsJson(game);
        if (!result.ok) {
            alert(t("editor.exportError") + " " + result.error);
            return;
        }
        const blob = new Blob([result.json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = (game.title.en?.trim() || "game") + ".json";
        a.click();
        URL.revokeObjectURL(url);
    }

    return (
        <main className="game-bg flex min-h-screen w-full flex-col items-center p-6 text-white">
            <h1 className="text-2xl font-bold">{t("editor.title")}</h1>
            <div className="game-board-bg mt-4 flex w-full max-w-md items-center rounded-full px-6 py-3">
                <input
                    type="text"
                    placeholder={t("editor.gameNamePlaceholder")}
                    value={game.title[currLanguage]}
                    onChange={(e) => handleGameTitleChange(e.target.value)}
                    className="w-full border-none bg-transparent p-0 text-center text-lg font-bold text-white outline-none placeholder-white/50"
                />
            </div>
            <div className="flex flex-col items-center gap-2">{t("editor.round")} {curreRound + 1}</div>
            <div className="flex items-center gap-2 m-5">
                <button
                    type="button"
                    onClick={() => setCurreRound((r) => Math.max(r - 1, 0))}
                    className="game-board-bg cursor-pointer flex items-center gap-2 rounded-full px-4 py-2 font-bold text-white transition-colors hover:bg-(--game-accent)"
                >
                    <ChevronLeft className="size-5" aria-hidden />
                    {t("editor.previousRound")}
                </button>
                <button
                    type="button"
                    onClick={() => setCurreRound((r) => Math.min(r + 1, 1))}
                    className="game-board-bg cursor-pointer flex items-center gap-2 rounded-full px-4 py-2 font-bold text-white transition-colors hover:bg-(--game-accent)"
                >
                    {t("editor.nextRound")}
                    <ChevronRight className="size-5" aria-hidden />
                </button>
                <button
                    type="button"
                    onClick={handleExport}
                    className="game-board-bg cursor-pointer flex items-center gap-2 rounded-full px-4 py-2 font-bold text-white transition-colors hover:bg-(--game-accent)"
                >
                    <Download className="size-5" aria-hidden />
                    {t("editor.export")}
                </button>
            </div>
            <div className="flex flex-col justify-center gap-2">
                {game.rounds[curreRound].categories.map((category, index) => (
                    <div key={index} className="flex w-full flex-row items-center gap-2">
                        <div
                            className="game-board-bg flex min-w-[400px] items-center rounded-full p-6 font-bold text-3xl text-white"
                        >
                            <input
                                type="text"
                                placeholder={t("editor.categoryTitlePlaceholder")}
                                value={category.title[currLanguage]}
                                onChange={(e) => handleCategoryTitleChange(e.target.value, index)}
                                className="w-full border-none bg-transparent p-0 font-bold text-3xl text-white outline-none placeholder-white/50"
                            />
                        </div>
                        {category.questions.map((question, questionIndex) => {
                            const isEmptyQuestion = !question.text[currLanguage]?.trim();
                            const cell = (
                                <button
                                    key={question.id}
                                    type="button"
                                    onClick={() =>
                                        setSelectedQuestion({ catIndex: index, questionIndex })
                                    }
                                    className={`game-board-bg mr-2 flex w-full min-w-[200px] flex-1 cursor-pointer items-center justify-center rounded-4xl p-6 font-bold text-2xl text-white transition-colors hover:bg-(--game-accent)! ${
                                        isEmptyQuestion ? "border-2 border-dashed border-(--game-accent)" : ""
                                    }`}
                                >
                                    {question.price}
                                </button>
                            );
                            return isEmptyQuestion ? (
                                <Tooltip key={question.id}>
                                    <TooltipTrigger asChild>{cell}</TooltipTrigger>
                                    <TooltipContent>{t("editor.emptyQuestionTooltip")}</TooltipContent>
                                </Tooltip>
                            ) : (
                                cell
                            );
                        })}
                    </div>

                ))}
            </div>

            <section className="mt-8 w-full max-w-4xl">
                <h2 className="mb-2 text-xl font-bold text-(--game-accent)">{t("editor.catInBag")}</h2>
                <div className="flex flex-row items-center gap-2">
                    <div className="game-board-bg flex min-w-[280px] items-center rounded-full px-6 py-4 font-bold text-xl text-white">
                        <input
                            type="text"
                            placeholder={t("editor.categoryTitlePlaceholder")}
                            value={game.catInBagCategory.title[currLanguage]}
                            onChange={(e) => handleCatInBagCategoryTitleChange(e.target.value)}
                            className="w-full border-none bg-transparent p-0 font-bold text-xl text-white outline-none placeholder-white/50"
                        />
                    </div>
                    {game.catInBagCategory.questions.map((q, idx) => (
                        <button
                            key={q.id}
                            type="button"
                            onClick={() => setSelectedCatInBagQuestion(idx)}
                            className="game-board-bg flex min-w-[80px] flex-1 cursor-pointer items-center justify-center rounded-4xl p-4 font-bold text-xl text-white transition-colors hover:bg-(--game-accent)!"
                        >
                            {idx + 1}
                        </button>
                    ))}
                </div>
            </section>

            <section className="mt-6 w-full max-w-2xl">
                <h2 className="mb-2 text-xl font-bold text-(--game-accent)">{t("editor.finalQuestion")}</h2>
                <div className="flex flex-col gap-3">
                    <div className="game-board-bg flex items-center rounded-2xl px-4 py-3">
                        <input
                            type="text"
                            placeholder={t("editor.finalQuestionCategoryPlaceholder")}
                            value={game.finalQuestion.category[currLanguage]}
                            onChange={(e) => handleFinalQuestionChange("category", e.target.value)}
                            className="w-full border-none bg-transparent p-0 text-lg font-bold text-white outline-none placeholder-white/50"
                        />
                    </div>
                    <div className="game-board-bg flex items-center rounded-2xl px-4 py-3">
                        <input
                            type="text"
                            placeholder={t("editor.questionTextPlaceholder")}
                            value={game.finalQuestion.text[currLanguage]}
                            onChange={(e) => handleFinalQuestionChange("text", e.target.value)}
                            className="w-full border-none bg-transparent p-0 text-lg font-bold text-white outline-none placeholder-white/50"
                        />
                    </div>
                    <div className="game-board-bg flex items-center rounded-2xl px-4 py-3">
                        <input
                            type="text"
                            placeholder={t("editor.answerPlaceholder")}
                            value={game.finalQuestion.answer[currLanguage]}
                            onChange={(e) => handleFinalQuestionChange("answer", e.target.value)}
                            className="w-full border-none bg-transparent p-0 text-lg font-bold text-white outline-none placeholder-white/50"
                        />
                    </div>
                </div>
            </section>

            <Dialog
                open={selectedQuestion !== null}
                onOpenChange={(open) => !open && setSelectedQuestion(null)}
            >
                <DialogContent className="border-(--game-accent)/40 bg-(--game-panel) text-white sm:max-w-lg">
                    <DialogTitle className="text-(--game-accent)">
                        {selectedQuestion !== null
                            ? game.rounds[curreRound].categories[selectedQuestion.catIndex].title[
                                  currLanguage
                              ]
                            : ""}
                    </DialogTitle>
                    {selectedQuestion !== null && (
                        <QuestionInput
                            question={
                                game.rounds[curreRound].categories[selectedQuestion.catIndex]
                                    .questions[selectedQuestion.questionIndex]
                            }
                            currLanguage={currLanguage}
                            onChangeQuestionText={(value) =>
                                handleQuestionTextChange(
                                    value,
                                    selectedQuestion.catIndex,
                                    selectedQuestion.questionIndex
                                )
                            }
                            onChangeQuestionAnswer={(value) =>
                                handleQuestionAnswerChange(
                                    value,
                                    selectedQuestion.catIndex,
                                    selectedQuestion.questionIndex
                                )
                            }
                            onSave={() => setSelectedQuestion(null)}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <Dialog
                open={selectedCatInBagQuestion !== null}
                onOpenChange={(open) => !open && setSelectedCatInBagQuestion(null)}
            >
                <DialogContent className="border-(--game-accent)/40 bg-(--game-panel) text-white sm:max-w-lg">
                    <DialogTitle className="text-(--game-accent)">
                        {t("editor.catInBag")} — {selectedCatInBagQuestion !== null && selectedCatInBagQuestion + 1}
                    </DialogTitle>
                    {selectedCatInBagQuestion !== null && (() => {
                        const q = game.catInBagCategory.questions[selectedCatInBagQuestion];
                        return (
                            <div className="flex flex-col gap-3">
                                <div className="game-board-bg flex items-center rounded-2xl px-4 py-3">
                                    <input
                                        type="text"
                                        placeholder={t("editor.catInBagQuestionCategoryPlaceholder")}
                                        value={q.category?.[currLanguage] ?? ""}
                                        onChange={(e) => handleCatInBagQuestionChange(selectedCatInBagQuestion, "category", e.target.value)}
                                        className="w-full border-none bg-transparent p-0 text-lg font-bold text-white outline-none placeholder-white/50"
                                    />
                                </div>
                                <div className="game-board-bg flex items-center rounded-2xl px-4 py-3">
                                    <input
                                        type="text"
                                        placeholder={t("editor.questionTextPlaceholder")}
                                        value={q.text?.[currLanguage] ?? ""}
                                        onChange={(e) => handleCatInBagQuestionChange(selectedCatInBagQuestion, "text", e.target.value)}
                                        className="w-full border-none bg-transparent p-0 text-lg font-bold text-white outline-none placeholder-white/50"
                                    />
                                </div>
                                <div className="game-board-bg flex items-center rounded-2xl px-4 py-3">
                                    <input
                                        type="text"
                                        placeholder={t("editor.answerPlaceholder")}
                                        value={q.answer?.[currLanguage] ?? ""}
                                        onChange={(e) => handleCatInBagQuestionChange(selectedCatInBagQuestion, "answer", e.target.value)}
                                        className="w-full border-none bg-transparent p-0 text-lg font-bold text-white outline-none placeholder-white/50"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedCatInBagQuestion(null)}
                                    className="cursor-pointer rounded-full bg-(--game-accent) px-8 py-4 text-xl font-bold text-(--game-accent-foreground) transition-colors hover:bg-(--game-accent-hover)"
                                >
                                    {t("editor.save")}
                                </button>
                            </div>
                        );
                    })()}
                </DialogContent>
            </Dialog>
        </main>
    );
}
