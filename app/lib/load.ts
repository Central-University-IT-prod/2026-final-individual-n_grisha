import {
  JeopardyPackSchema,
  type JeopardyPack,
  type CatInBagQuestion,
  type GameWithPlacements,
} from "../types/jeopardy";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function validateGame(data: unknown): GameWithPlacements {
  const result = JeopardyPackSchema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Game schema validation failed: ${issues}`);
  }

  const pack = result.data;
  const shuffledCatInBag = shuffle(pack.catInBagCategory.questions);
  const CAT_IN_BAG_PER_ROUND = 2;

  const catInBagPlacements: Record<string, CatInBagQuestion> = {};

  const auctionPlacementIds = new Set<string>();

  pack.rounds.forEach((round, roundIdx) => {
    const roundQuestionIds = round.categories.flatMap((c) =>
      c.questions.map((q) => q.id)
    );
    const selectedCatInBagIds = shuffle(roundQuestionIds).slice(0, CAT_IN_BAG_PER_ROUND);
    const catInBagForRound = shuffledCatInBag.slice(
      roundIdx * CAT_IN_BAG_PER_ROUND,
      (roundIdx + 1) * CAT_IN_BAG_PER_ROUND
    );
    selectedCatInBagIds.forEach((id, i) => {
      catInBagPlacements[id] = catInBagForRound[i];
    });

    const nonCatInBagIds = roundQuestionIds.filter((id) => !(id in catInBagPlacements));
    const auctionId = shuffle(nonCatInBagIds)[0];
    if (auctionId) auctionPlacementIds.add(auctionId);
  });

  return { ...pack, catInBagPlacements, auctionPlacementIds };
}

export async function loadGame(url: string): Promise<GameWithPlacements> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to load game from "${url}": ${res.status} ${res.statusText}`);
  }
  const data: unknown = await res.json();
  return validateGame(data);
}