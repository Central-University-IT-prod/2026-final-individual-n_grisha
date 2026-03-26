const THEME_STORAGE_KEY = "game-theme";
export const THEMES = ["default", "ocean", "light"] as const;
export type ThemeId = (typeof THEMES)[number];

export function getStoredTheme(): ThemeId {
  if (typeof window === "undefined") return "default";
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored && THEMES.includes(stored as ThemeId) ? (stored as ThemeId) : "default";
  } catch {
    return "default";
  }
}

export function applyTheme(theme: ThemeId): void {
  const html = document.documentElement;
  if (theme === "default") {
    html.removeAttribute("data-theme");
  } else {
    html.setAttribute("data-theme", theme);
  }
  if (typeof window !== "undefined") {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }
}

export function initTheme(): void {
  const theme = getStoredTheme();
  applyTheme(theme);
}
