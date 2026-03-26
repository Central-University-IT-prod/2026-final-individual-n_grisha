import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PlusIcon, ImportIcon, Upload, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import { getGamePacksWithTitles, saveGamePack, deleteGamePack, initPackManger, getSelectedPackId, setSelectedPackId as setStoredSelectedPackId } from "@/lib/gamePacksManager";
import { JeopardyPackSchema, type JeopardyPack } from "@/types/jeopardy";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

export function GamePacksList() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [selectedPackId, setSelectedPackId] = useState<string | null>(() => getSelectedPackId());
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [packsVersion, setPacksVersion] = useState(0);
  const lang = (i18n.language === "ru-RU" || i18n.language?.startsWith("ru") ? "ru" : "en") as "en" | "ru";

  const packs = useMemo(() => getGamePacksWithTitles(), [packsVersion]);

  useEffect(() => {
    initPackManger();
    setPacksVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    setStoredSelectedPackId(selectedPackId ?? "default");
  }, [selectedPackId]);

  const handleOpenEditor = () => {
    navigate("/editor");
  };

  const processFile = useCallback(
    (file: File) => {
      setImportError(null);
      if (!file.name.toLowerCase().endsWith(".json")) {
        setImportError(t("gamePacksList.importErrorNotJson"));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = reader.result as string;
          const data = JSON.parse(text) as unknown;
          const result = JeopardyPackSchema.safeParse(data);
          if (!result.success) {
            const first = result.error.issues[0];
            const path = first.path.length ? `${first.path.join(".")}: ` : "";
            setImportError(t("gamePacksList.importErrorValidation") + " " + path + first.message);
            return;
          }
          saveGamePack(result.data as JeopardyPack);
          setPacksVersion((v) => v + 1);
          setImportModalOpen(false);
        } catch {
          setImportError(t("gamePacksList.importErrorInvalidJson"));
        }
      };
      reader.readAsText(file, "utf-8");
    },
    [t]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
      e.target.value = "";
    },
    [processFile]
  );

  const openImportModal = useCallback(() => {
    setImportError(null);
    setImportModalOpen(true);
  }, []);

  const handleDeletePack = useCallback(
    (e: React.MouseEvent, packId: string) => {
      e.stopPropagation();
      if (!window.confirm(t("gamePacksList.deleteConfirm"))) return;
      deleteGamePack(packId);
      setSelectedPackId((id) => (id === packId ? null : id));
      setPacksVersion((v) => v + 1);
    },
    [t]
  );

  return (
    <div className="w-full min-w-44 rounded-xl border border-(--game-accent) bg-black/20 px-6 py-6 shadow-[0_0_24px_rgba(0,0,0,0.4)] backdrop-blur-sm">
      <div className="flex flex-row flex-wrap gap-5 overflow-y-scroll">
        {packs.map((pack) => {
          const isSelected = selectedPackId === pack.id;
          return (
            <div
              key={pack.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedPackId(pack.id)}
              onKeyDown={(e) => e.key === "Enter" && setSelectedPackId(pack.id)}
              className={`relative flex min-w-[250px] max-w-[250px] min-h-[200px] cursor-pointer flex-col justify-center rounded-md border-2 p-4 items-center transition-colors ${
                isSelected
                  ? "border-(--game-accent) bg-(--game-accent)/20"
                  : "border-(--game-accent)/40 bg-(--game-panel)/40 hover:border-(--game-accent) hover:bg-(--game-panel)/60"
              }`}
            >
              {pack.id !== "default" && (
                <button
                  type="button"
                  onClick={(e) => handleDeletePack(e, pack.id)}
                  className="absolute top-2 right-2 rounded p-1.5 text-white/60 transition-colors hover:bg-red-500/30 hover:text-red-200 focus:outline-none focus:ring-2 focus:ring-(--game-accent)"
                  aria-label={t("gamePacksList.deletePack")}
                >
                  <Trash2 className="size-5" />
                </button>
              )}
              <p className={`text-center font-medium text-white/90 text-sm ${pack.id !== "default" ? "pr-8" : ""}`}>
                {pack.title[lang]}
              </p>
              <p className="mt-1 text-center text-xs text-white/50">
                {lang === "en" ? pack.title.ru : pack.title.en}
              </p>
            </div>
          );
        })}
        <div
          onClick={openImportModal}
          className="flex cursor-pointer flex-col justify-center min-w-[250px] min-h-[200px] rounded-md p-2 items-center border-2 border-dashed border-yellow-400 transition-colors hover:border-yellow-300 hover:bg-white/5"
        >
          <ImportIcon strokeWidth={2} color="yellow" className="w-10 h-10" />
          <p className="text-white/90 font-medium text-sm">
            {t("gamePacksList.importGame")}
          </p>
          <p className="text-white/50 text-center text-xs font-medium">
            {t("gamePacksList.importGameDescription")}
          </p>
        </div>
        <div
          onClick={handleOpenEditor}
          className="flex cursor-pointer flex-col justify-center max-w-[250px] min-h-[200px] rounded-md p-2 items-center border-2 border-dashed border-yellow-400 transition-colors hover:border-yellow-300 hover:bg-white/5"
        >
          <PlusIcon strokeWidth={2} color="yellow" className="w-10 h-10" />
          <p className="text-white/90 font-medium text-sm">
            {t("gamePacksList.openEditor")}
          </p>
          <p className="text-white/50 text-center text-xs font-medium">
            {t("gamePacksList.openEditorDescription")}
          </p>
        </div>
      </div>

      <Dialog open={importModalOpen} onOpenChange={setImportModalOpen}>
        <DialogContent className="border-(--game-accent)/40 bg-(--game-panel) text-white sm:max-w-md">
          <DialogTitle className="text-(--game-accent)">
            {t("gamePacksList.importModalTitle")}
          </DialogTitle>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 transition-colors ${
              isDragOver
                ? "border-(--game-accent) bg-(--game-accent)/20"
                : "border-white/30 bg-white/5"
            }`}
          >
            <Upload className="size-12 text-(--game-accent)" aria-hidden />
            <p className="text-center text-sm text-white/90">
              {t("gamePacksList.importDropHint")}
            </p>
            <label className="cursor-pointer rounded-full bg-(--game-accent) px-4 py-2 text-sm font-bold text-(--game-accent-foreground) transition-colors hover:opacity-90">
              <input
                type="file"
                accept=".json"
                className="sr-only"
                onChange={handleFileInputChange}
              />
              {t("gamePacksList.importChooseFile")}
            </label>
          </div>
          {importError && (
            <p className="rounded-md bg-red-500/20 px-3 py-2 text-sm text-red-200">
              {importError}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
