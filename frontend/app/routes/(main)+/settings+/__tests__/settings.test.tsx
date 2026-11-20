import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Theme } from "@bindings/settings";
import { wailsBridge } from "@/context/wailsBridge";
import { useI18nStore } from "@/context/I18nContext";
import { useSettingsStore } from "@/stores/settingsStore";
import SettingsRoute, { clientLoader } from "@/routes/(main)+/settings+/_index";

vi.mock("@/context/wailsBridge", () => ({
  wailsBridge: { getSettings: vi.fn(), updateSettings: vi.fn() },
}));

function renderSettings() {
  const Stub = createRoutesStub([{ path: "/settings", Component: SettingsRoute, loader: clientLoader }]);
  render(<Stub initialEntries={["/settings"]} />);
}

describe("Settings route", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useSettingsStore.setState(useSettingsStore.getInitialState(), true);
    useI18nStore.setState(useI18nStore.getInitialState(), true);
    vi.mocked(wailsBridge.getSettings).mockResolvedValue({ theme: Theme.ThemeDark });
    vi.mocked(wailsBridge.updateSettings).mockImplementation(async (s) => s);
  });

  it("marks the saved theme as selected", async () => {
    renderSettings();

    expect(await screen.findByRole("radio", { name: "Dark" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Light" })).not.toBeChecked();
  });

  it("saves the theme the user picks", async () => {
    renderSettings();

    await userEvent.click(await screen.findByRole("radio", { name: "Light" }));

    expect(wailsBridge.updateSettings).toHaveBeenCalledWith({ theme: Theme.ThemeLight });
    expect(screen.getByRole("radio", { name: "Light" })).toBeChecked();
  });

  it("tells the user when saving fails", async () => {
    vi.mocked(wailsBridge.updateSettings).mockRejectedValue(new Error("disk full"));
    renderSettings();

    await userEvent.click(await screen.findByRole("radio", { name: "Light" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("disk full");
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
  });

  it("switches the UI language", async () => {
    renderSettings();

    await userEvent.click(await screen.findByRole("radio", { name: "Tiếng Việt" }));

    expect(screen.getByRole("heading", { name: "Cài đặt" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Tối" })).toBeChecked();
  });
});
