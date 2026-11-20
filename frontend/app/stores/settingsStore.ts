import { create } from "zustand";
import { Theme, type Settings } from "@bindings/settings";
import { wailsBridge } from "@/context/wailsBridge";

interface SettingsState {
  settings: Settings;
  error: string | null;
  load: () => Promise<void>;
  setTheme: (theme: Theme) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>()((set, get) => ({
  settings: { theme: Theme.ThemeSystem },
  error: null,

  load: async () => {
    set({ settings: await wailsBridge.getSettings(), error: null });
  },

  setTheme: async (theme) => {
    const previous = get().settings;
    set({ settings: { ...previous, theme }, error: null });
    try {
      set({ settings: await wailsBridge.updateSettings({ ...previous, theme }) });
    } catch (err) {
      set({ settings: previous, error: err instanceof Error ? err.message : String(err) });
    }
  },
}));
