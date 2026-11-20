import { Service as SettingsService, type Settings } from "@bindings/settings";
import { Service as SystemService, type Info } from "@bindings/system";

/**
 * Single entry point from the UI to the Go backend.
 * Stores call this instead of importing generated bindings directly,
 * so tests mock one module and binding regeneration touches one file.
 */
export const wailsBridge = {
  getSystemInfo: (): Promise<Info> => SystemService.Info(),
  getSettings: (): Promise<Settings> => SettingsService.Get(),
  updateSettings: (next: Settings): Promise<Settings> => SettingsService.Update(next),
};
