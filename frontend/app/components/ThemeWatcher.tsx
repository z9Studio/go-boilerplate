import { useEffect } from "react";
import { useSettingsStore } from "@/stores/settingsStore";
import { applyTheme, resolveTheme } from "@/lib/theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Keeps <html> in sync with the saved theme and, for "system", the OS setting. */
export function ThemeWatcher() {
  const theme = useSettingsStore((s) => s.settings.theme);

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const sync = () => applyTheme(document.documentElement, resolveTheme(theme, media.matches));

    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [theme]);

  return null;
}
