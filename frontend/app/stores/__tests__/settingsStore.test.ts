import { beforeEach, describe, expect, it, vi } from "vitest";
import { Theme } from "@bindings/settings";
import { wailsBridge } from "@/context/wailsBridge";
import { useSettingsStore } from "@/stores/settingsStore";

vi.mock("@/context/wailsBridge", () => ({
  wailsBridge: { getSettings: vi.fn(), updateSettings: vi.fn() },
}));

describe("useSettingsStore", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSettingsStore.setState(useSettingsStore.getInitialState(), true);
  });

  it("starts with the system theme before anything is loaded", () => {
    expect(useSettingsStore.getState().settings.theme).toBe(Theme.ThemeSystem);
  });

  it("load() pulls saved settings from the Go backend", async () => {
    vi.mocked(wailsBridge.getSettings).mockResolvedValue({ theme: Theme.ThemeDark });

    await useSettingsStore.getState().load();

    expect(useSettingsStore.getState().settings.theme).toBe(Theme.ThemeDark);
  });

  it("setTheme() applies optimistically and persists through the bridge", async () => {
    vi.mocked(wailsBridge.updateSettings).mockImplementation(async (s) => s);

    const saving = useSettingsStore.getState().setTheme(Theme.ThemeLight);
    expect(useSettingsStore.getState().settings.theme).toBe(Theme.ThemeLight);
    await saving;

    expect(wailsBridge.updateSettings).toHaveBeenCalledWith({ theme: Theme.ThemeLight });
    expect(useSettingsStore.getState().error).toBeNull();
  });

  it("setTheme() rolls back and records the error when saving fails", async () => {
    vi.mocked(wailsBridge.updateSettings).mockRejectedValue(new Error("disk full"));

    await useSettingsStore.getState().setTheme(Theme.ThemeDark);

    expect(useSettingsStore.getState().settings.theme).toBe(Theme.ThemeSystem);
    expect(useSettingsStore.getState().error).toBe("disk full");
  });
});
