import { JeopardyPackSchema, type JeopardyPack } from "../types/jeopardy";
import defaultGameJson from "../src/game.json";

const GAME_PACKS_KEY = "gamePacks";
const GAME_PACK_PREFIX = "gamePack_";

const DEFAULT_PACK_ID = "default";

export const SELECTED_PACK_ID_KEY = "selectedGamePackId";

export function getSelectedPackId(): string {
    return localStorage.getItem(SELECTED_PACK_ID_KEY) || DEFAULT_PACK_ID;
}

export function setSelectedPackId(id: string): void {
    localStorage.setItem(SELECTED_PACK_ID_KEY, id);
}

export function initPackManger() {
    const gamePacks = localStorage.getItem(GAME_PACKS_KEY);
    if (!gamePacks) {
        const parsed = JeopardyPackSchema.safeParse(defaultGameJson);
        const defaultPack: JeopardyPack = parsed.success ? parsed.data : (defaultGameJson as JeopardyPack);
        localStorage.setItem(GAME_PACKS_KEY, JSON.stringify([GAME_PACK_PREFIX + DEFAULT_PACK_ID]));
        localStorage.setItem(GAME_PACK_PREFIX + DEFAULT_PACK_ID, JSON.stringify(defaultPack));
    }
}


export function getGamePacks() {
    const gamePacks = localStorage.getItem(GAME_PACKS_KEY);
    if (!gamePacks) return [];
    return JSON.parse(gamePacks);
}

export type GamePackInfo = {
    id: string;
    title: { en: string; ru: string };
};

export function getGamePacksWithTitles(): GamePackInfo[] {
    const keys = getGamePacks() as string[];
    return keys
        .filter((key) => typeof key === "string" && key.startsWith(GAME_PACK_PREFIX))
        .map((key) => {
            const id = key.slice(GAME_PACK_PREFIX.length);
            const pack = getGamePack(id) as { title?: { en?: string; ru?: string } } | null;
            const title = pack?.title;
            if (!title || typeof title.en !== "string" || typeof title.ru !== "string") return null;
            return { id, title: { en: title.en, ru: title.ru } };
        })
        .filter((p): p is GamePackInfo => p != null);
}

export function saveGamePack(gamePack: JeopardyPack) {
    const gamePacks = getGamePacks();
    const gameId = crypto.randomUUID();
    gamePacks.push(GAME_PACK_PREFIX + gameId);
    localStorage.setItem(GAME_PACKS_KEY, JSON.stringify(gamePacks));
    localStorage.setItem(GAME_PACK_PREFIX + gameId, JSON.stringify(gamePack));
    return gameId;
}   

export function getGamePack(gameId: string) {
    return JSON.parse(localStorage.getItem(GAME_PACK_PREFIX + gameId) || "{}");
}

export function deleteGamePack(gameId: string) {
    const gamePacks = getGamePacks();
    gamePacks.splice(gamePacks.indexOf(GAME_PACK_PREFIX + gameId), 1);
    localStorage.setItem(GAME_PACKS_KEY, JSON.stringify(gamePacks));
    localStorage.removeItem(GAME_PACK_PREFIX + gameId);
}
