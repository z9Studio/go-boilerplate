import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { TitleBar } from "@/layouts/TitleBar";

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
});
