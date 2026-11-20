import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { TitleBar } from "@/layouts/TitleBar";
import { useSpotlightStore } from "@/components/spotlight/spotlightStore";
import userEvent from "@testing-library/user-event";

vi.mock("@/context/wailsBridge", () => ({ wailsBridge: { updateSettings: vi.fn() } }));
vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));

describe("TitleBar", () => {
  it("has language, theme, settings and notification controls", async () => {
    const Stub = createRoutesStub([{ path: "/", Component: TitleBar }]);
    render(<Stub />);

    expect(await screen.findByRole("button", { name: "Select language" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Switch to Dark mode" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute("href", "/settings");
    expect(screen.getByRole("button", { name: /Notifications/ })).toBeInTheDocument();
  });

  it("opens spotlight from the search button", async () => {
    const Stub = createRoutesStub([{ path: "/", Component: TitleBar }]);
    render(<Stub />);

    await userEvent.click(await screen.findByRole("button", { name: "Search" }));

    expect(useSpotlightStore.getState().isOpen).toBe(true);
  });
});

