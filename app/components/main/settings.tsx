import i18n from "@/i18n";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { getVolume, setVolume } from "@/lib/soundManager";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { RefreshCcwIcon } from "lucide-react";
import { applyTheme, getStoredTheme, type ThemeId } from "@/lib/theme";




export function Settings() {
  const { t, i18n } = useTranslation();
  const currLanguage = (i18n.language === "ru-RU" || i18n.language?.startsWith("ru") ? "ru" : "en") as "en" | "ru";
  const [theme, setThemeState] = useState<ThemeId>(() => getStoredTheme());

  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);
  const [volume, setVolumeState] = useState(getVolume());
  const [devMode, setDevMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("devMode");
    return saved ? JSON.parse(saved) : false;
  });


  const handleResetOnboarding = () => {
    localStorage.removeItem("onboarding");
    window.location.reload();
  };

  const handleVolumeChange = (values: number[]) => {
    const val = (values[0] ?? 0) / 100;
    setVolumeState(val);
    setVolume(val);
  };
  
  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value as "en" | "ru";
    i18n.changeLanguage(lang === "ru" ? "ru-RU" : "en-US");
  };

  const handleThemeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value as ThemeId;
    setThemeState(next);
    applyTheme(next);
  };

  const themeLabel = (id: ThemeId) =>
    id === "ocean" ? t("settings.themeOcean") : id === "light" ? t("settings.themeLight") : t("settings.themeDefault");

  const handleDevModeChange = (checked: boolean) => {
    setDevMode(checked);
    localStorage.setItem("devMode", JSON.stringify(checked));
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-5 pt-1">
      <div className="flex flex-col gap-2">
        <label htmlFor="settings-language" className="text-sm font-medium text-(--game-accent)">
          {t("settings.language")}
        </label>
        <select
          id="settings-language"
          value={currLanguage}
          onChange={handleLanguageChange}
          className="w-full rounded-lg border border-(--game-accent)/25 bg-(--game-panel)/80 px-4 py-2.5 font-sans text-base text-white focus:border-(--game-accent)/70 focus:bg-(--game-panel) focus:outline-none focus:ring-2 focus:ring-(--game-accent)/30 [&_option]:bg-(--game-panel) [&_option]:text-white"
        >
          <option value="en">{t("settings.languageEn")}</option>
          <option value="ru">{t("settings.languageRu")}</option>
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="settings-theme" className="text-sm font-medium text-(--game-accent)">
          {t("settings.theme")}
        </label>
        <select
          id="settings-theme"
          value={theme}
          onChange={handleThemeChange}
          className="w-full rounded-lg border border-(--game-accent)/25 bg-(--game-panel)/80 px-4 py-2.5 font-sans text-base text-white focus:border-(--game-accent)/70 focus:bg-(--game-panel) focus:outline-none focus:ring-2 focus:ring-(--game-accent)/30 [&_option]:bg-(--game-panel) [&_option]:text-white"
        >
          <option value="default">{themeLabel("default")}</option>
          <option value="ocean">{themeLabel("ocean")}</option>
          <option value="light">{themeLabel("light")}</option>
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="settings-volume" className="text-sm font-medium text-(--game-accent)">
          {t("settings.volume")}
        </label>
        <div className="flex items-center gap-3">
          <Slider
            min={0}
            max={100}
            step={1}
            value={[Math.round(volume * 100)]}
            onValueChange={handleVolumeChange}
            className="flex-1 min-w-0 **:data-[slot=slider-track]:bg-(--game-panel) **:data-[slot=slider-range]:bg-(--game-accent) **:data-[slot=slider-thumb]:border-(--game-accent) **:data-[slot=slider-thumb]:bg-(--game-accent-foreground)"
          />
          <span className="shrink-0 tabular-nums text-sm font-medium text-(--game-accent) w-10 text-right">
            {t("settings.volumePercent", { percent: Math.round(volume * 100) })}
          </span>
        </div>
      </div>
      <div className="flex flex-row items-center justify-between gap-2 pt-1">
        <p className="text-sm font-medium text-(--game-accent)">DevMode</p>
        <Switch checked={devMode} onCheckedChange={handleDevModeChange} />
      </div>
      <div className="flex flex-col gap-2 pt-1">
        <p className="text-sm font-medium text-(--game-accent)">{t("settings.resetOnboarding")}</p>
        <Button className="bg-red-500 hover:bg-red-600 cursor-pointer" size="icon" onClick={handleResetOnboarding}>
          <RefreshCcwIcon className="w-4 h-4" />
        </Button>
      </div>

    </div>
  );
}
