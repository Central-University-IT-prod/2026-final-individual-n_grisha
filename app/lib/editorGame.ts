import { z } from "zod";
import type { JeopardyPack } from "@/types/jeopardy";

export const EDITOR_GAME_KEY = "editorGame";

const relaxedLocalizedString = z.object({
  en: z.string(),
  ru: z.string(),
});

const relaxedQuestion = z.object({
  id: z.string(),
  price: z.number(),
  text: relaxedLocalizedString,
  answer: relaxedLocalizedString,
});

const relaxedCategory = z.object({
  title: relaxedLocalizedString,
  questions: z.array(relaxedQuestion).length(5),
});

const relaxedRound = z.object({
  index: z.number(),
  categories: z.array(relaxedCategory).length(6),
});

const relaxedCatInBagQuestion = z.object({
  id: z.string(),
  category: relaxedLocalizedString,
  price: z.number(),
  text: relaxedLocalizedString,
  answer: relaxedLocalizedString,
});

const relaxedCatInBagCategory = z.object({
  title: relaxedLocalizedString,
  questions: z.array(relaxedCatInBagQuestion).min(4),
});

const relaxedJeopardyPackSchema = z.object({
  title: relaxedLocalizedString,
  rounds: z.array(relaxedRound).length(2),
  catInBagCategory: relaxedCatInBagCategory,
  finalQuestion: z.object({
    category: relaxedLocalizedString,
    text: relaxedLocalizedString,
    answer: relaxedLocalizedString,
  }),
});

export function saveEditorGame(game: JeopardyPack): void {
  localStorage.setItem(EDITOR_GAME_KEY, JSON.stringify(game));
}

export type ValidationResult =
  | { success: true }
  | { success: false; error: string };

export function validateEditorGame(game: JeopardyPack): ValidationResult {
  const result = relaxedJeopardyPackSchema.safeParse(game);
  if (result.success) return { success: true };
  const issue = result.error.issues[0];
  const path = issue.path.length ? `${issue.path.join(".")}: ` : "";
  return { success: false, error: path + issue.message };
}

export function exportGameAsJson(game: JeopardyPack): { ok: true; json: string } | { ok: false; error: string } {
  const validation = validateEditorGame(game);
  if (!validation.success) return { ok: false, error: validation.error };
  return { ok: true, json: JSON.stringify(game, null, 2) };
}

export function createEmptyGame(): JeopardyPack {
  const emptyLoc = { en: "", ru: "" };
  const emptyQuestion = (id: string, price: number) => ({
    id,
    price,
    text: { ...emptyLoc },
    answer: { ...emptyLoc },
  });
  const emptyCategory = (catIdx: number, roundIdx: number) => ({
    title: { ...emptyLoc },
    questions: [100, 200, 300, 400, 500].map((price, qIdx) =>
      emptyQuestion(`r${roundIdx}-c${catIdx}-q${qIdx}`, price)
    ),
  });
  const emptyRound = (roundIdx: number) => ({
    index: roundIdx,
    categories: Array.from({ length: 6 }, (_, cIdx) =>
      emptyCategory(cIdx, roundIdx)
    ),
  });
  return {
    title: { en: "New Game", ru: "Новая игра" },
    rounds: [emptyRound(0), emptyRound(1)],
    catInBagCategory: {
      title: { en: "Cat in the Bag", ru: "Кот в мешке" },
      questions: Array.from({ length: 4 }, (_, i) => ({
        id: `cib-${i + 1}`,
        category: { ...emptyLoc },
        price: [500, 400, 300, 200][i],
        text: { ...emptyLoc },
        answer: { ...emptyLoc },
      })),
    },
    finalQuestion: {
      category: { ...emptyLoc },
      text: { ...emptyLoc },
      answer: { ...emptyLoc },
    },
  };
}

