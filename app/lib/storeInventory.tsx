

const hatGlob = import.meta.glob<string>("../src/hats/*.png", {
  eager: true,
  as: "url",
});

const hatIdToPrice: Record<string, number> = {
  classicFedora: 0,
  fez: 0,
  bicorn: 0,
  beanieWithTassels: 0,
  lumberjack: 50,
  crown: 100,
  antlers: 75,
  "50sMilitary": 60,
};

function idToName(id: string): string {
  return id
    .replace(/([A-Z])/g, " $1")
    .replace(/^\d+/, (n) => n + " ")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

export type HatItem = {
  id: string;
  name: string;
  src: string;
  price: number;
};

export type BorderColorItem = {
  id: string;
  name: string;
  color: string;
  price: number;
};

export const HATS: HatItem[] = Object.entries(hatGlob).map(
  ([path, src]) => {
    const id = path.replace(/^.*\//, "").replace(/\.png$/, "");
    return {
      id,
      name: idToName(id),
      src,
      price: hatIdToPrice[id] ?? 80,
    };
  }
);

export const BORDER_COLORS: BorderColorItem[] = [
  { id: "none", name: "None", color: "", price: 0 },
  { id: "grey", name: "Grey", color: "#9ca3af", price: 0 },
  { id: "gold", name: "Gold", color: "#eab308", price: 0 },
  { id: "silver", name: "Silver", color: "#94a3b8", price: 0 },
  { id: "bronze", name: "Bronze", color: "#b45309", price: 0 },
  { id: "red", name: "Red", color: "#ef4444", price: 25 },
  { id: "blue", name: "Blue", color: "#3b82f6", price: 25 },
  { id: "green", name: "Green", color: "#22c55e", price: 25 },
  { id: "purple", name: "Purple", color: "#a855f7", price: 40 },
  { id: "amber", name: "Amber", color: "#f59e0b", price: 40 },
  { id: "rose", name: "Rose", color: "#f43f5e", price: 40 },
];

export const storeInventory = {
  hats: HATS,
  borderColors: BORDER_COLORS,
} as const;
