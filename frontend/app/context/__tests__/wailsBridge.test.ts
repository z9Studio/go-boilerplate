import { describe, expect, it, vi } from "vitest";
import { Service as SettingsService, Theme } from "@bindings/settings";
import { Service as SystemService } from "@bindings/system";
import { wailsBridge } from "@/context/wailsBridge";

vi.mock("@bindings/settings", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@bindings/settings")>()),
  Service: { Get: vi.fn(), Update: vi.fn() },
}));
vi.mock("@bindings/system", () => ({ Service: { Info: vi.fn() } }));

describe("wailsBridge", () => {
  it("delegates to the generated Go bindings", async () => {
    vi.mocked(SystemService.Info).mockResolvedValue({ name: "X" } as never);
    vi.mocked(SettingsService.Get).mockResolvedValue({ theme: Theme.ThemeDark } as never);
    vi.mocked(SettingsService.Update).mockImplementation((s) => Promise.resolve(s) as never);

    expect(await wailsBridge.getSystemInfo()).toEqual({ name: "X" });
    expect(await wailsBridge.getSettings()).toEqual({ theme: Theme.ThemeDark });
    expect(await wailsBridge.updateSettings({ theme: Theme.ThemeLight })).toEqual({ theme: Theme.ThemeLight });
  });
});
