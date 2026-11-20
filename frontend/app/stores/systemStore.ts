import { create } from "zustand";
import type { Info } from "@bindings/system";
import { wailsBridge } from "@/context/wailsBridge";

interface SystemState {
  info: Info | null;
  load: () => Promise<void>;
}

export const useSystemStore = create<SystemState>()((set, get) => ({
  info: null,

  // App metadata never changes while running, so fetch it only once.
  load: async () => {
    if (get().info) return;
    set({ info: await wailsBridge.getSystemInfo() });
  },
}));
