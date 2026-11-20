import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Theme, type Settings } from "@bindings/settings";
import { wailsBridge } from "@/context/wailsBridge";

interface SettingsState {
  /** What the UI shows (may be an optimistic, not-yet-saved value). */
  settings: Settings;
  /** Last value the backend confirmed; the rollback target on failure. */
  saved: Settings;
  error: string | null;
  load: () => Promise<void>;
  setTheme: (theme: Theme) => Promise<void>;
}

const DEFAULTS: Settings = { theme: Theme.ThemeSystem };

// Saves run one at a time so the backend receives them in click order,
// and only the newest request may change what the UI shows.
let queue: Promise<unknown> = Promise.resolve();
let latest = 0;

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: DEFAULTS,
      saved: DEFAULTS,
      error: null,

      // Never throws: root's clientLoader awaits this, and a failure there would
      // replace the whole app with the error screen. Keep defaults and report.
      load: async () => {
        try {
          const settings = await wailsBridge.getSettings();
          set({ settings, saved: settings, error: null });
        } catch (err) {
          set({ error: err instanceof Error ? err.message : String(err) });
        }
      },

      setTheme: (theme) => {
        const id = ++latest;
        const next = { ...get().settings, theme };
        set({ settings: next, error: null });

        const run = queue.then(async () => {
          try {
            const saved = await wailsBridge.updateSettings(next);
            set(id === latest ? { saved, settings: saved } : { saved });
          } catch (err) {
            if (id !== latest) return; // a newer save decides the final state
            set({ settings: get().saved, error: err instanceof Error ? err.message : String(err) });
          }
        });
        queue = run;
        return run;
      },
    }),
    {
      // Go is the source of truth; this cache only lets lib/themeBootstrap.ts
      // paint the right theme before JS loads. Only confirmed values are cached.
      name: "app.settings",
      partialize: (s) => ({ settings: s.saved, saved: s.saved }),
    },
  ),
);
