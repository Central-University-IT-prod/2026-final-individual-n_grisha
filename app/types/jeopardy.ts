import { z } from "zod";

export const LocalizedStringSchema = z.object({
  en: z.string().min(1, "English text required"),
  ru: z.string().min(1, "Russian text required"),
});

export const QuestionSchema = z.object({
  id: z.string(),
  price: z.number(),
  text: LocalizedStringSchema,
  answer: LocalizedStringSchema,
});

export const CategorySchema = z.object({
  title: LocalizedStringSchema,
  questions: z.array(QuestionSchema).length(5),
});

export const CatInBagQuestionSchema = z.object({
  id: z.string(),
  category: LocalizedStringSchema,
  price: z.number(),
  text: LocalizedStringSchema,
  answer: LocalizedStringSchema,
});

export const CatInBagCategorySchema = z.object({
  title: LocalizedStringSchema,
  questions: z.array(CatInBagQuestionSchema).min(4),
});

export const RoundSchema = z.object({
  index: z.number(),
  categories: z.array(CategorySchema).length(6),
});

export const JeopardyPackSchema = z.object({
  title: LocalizedStringSchema,
  rounds: z.array(RoundSchema).length(2),
  catInBagCategory: CatInBagCategorySchema,
  finalQuestion: z.object({
    category: LocalizedStringSchema,
    text: LocalizedStringSchema,
    answer: LocalizedStringSchema,
  }),
});

export type JeopardyPack = z.infer<typeof JeopardyPackSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type CatInBagQuestion = z.infer<typeof CatInBagQuestionSchema>;
export type CatInBagCategory = z.infer<typeof CatInBagCategorySchema>;

export type GameWithPlacements = JeopardyPack & {
  catInBagPlacements: Record<string, CatInBagQuestion>;
  auctionPlacementIds: Set<string>;
};
