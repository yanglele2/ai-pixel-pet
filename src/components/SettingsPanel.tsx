import { RotateCcw, Trash2, Upload } from "lucide-react";
import type { AdapterMode, PetSettings } from "../domain/types";

interface SettingsPanelProps {
  settings: PetSettings;
  customActionCount: number;
  onSettingsChange(settings: PetSettings): void;
  onUploadNew(file: File): void;
  onClearCustomActions(): void;
  onResetPet(): void;
}

export function SettingsPanel({
  settings,
  customActionCount,
  onSettingsChange,
  onUploadNew,
  onClearCustomActions,
  onResetPet
}: SettingsPanelProps) {
  function setMode(adapterMode: AdapterMode) {
    onSettingsChange({ ...settings, adapterMode });
  }

  return (
    <aside className="settings-panel">
      <h2>设置</h2>
      <div className="segmented-control" aria-label="adapter mode">
        <button className={settings.adapterMode === "mock" ? "active" : ""} type="button" onClick={() => setMode("mock")}>
          Mock
        </button>
        <button
          className={settings.adapterMode === "realtime" ? "active" : ""}
          type="button"
          onClick={() => setMode("realtime")}
        >
          Realtime
        </button>
      </div>
      <label className="toggle-row">
        <input
          type="checkbox"
          checked={settings.muted}
          onChange={(event) => onSettingsChange({ ...settings, muted: event.target.checked })}
        />
        静音
      </label>
      <label className="utility-button file-button">
        <Upload size={16} />
        上传新图
        <input
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) {
              onUploadNew(file);
            }
          }}
        />
      </label>
      <button className="utility-button" type="button" onClick={onClearCustomActions} disabled={customActionCount === 0}>
        <Trash2 size={16} />
        清空自定义动作
      </button>
      <button className="utility-button" type="button" onClick={onResetPet}>
        <RotateCcw size={16} />
        重新创建
      </button>
    </aside>
  );
}
