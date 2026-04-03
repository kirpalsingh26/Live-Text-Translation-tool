import { create } from "zustand";
import type { SupportedLanguage, TranslationHistoryItem } from "../types";

interface AppState {
  src: SupportedLanguage;
  tgt: Exclude<SupportedLanguage, "auto">;
  history: TranslationHistoryItem[];
  isAuthenticated: boolean;
  setLanguages: (src: SupportedLanguage, tgt: Exclude<SupportedLanguage, "auto">) => void;
  swapLanguages: () => void;
  addHistory: (item: TranslationHistoryItem) => void;
  setAuthenticated: (value: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  src: "auto",
  tgt: "en",
  history: [],
  isAuthenticated: false,
  setLanguages: (src, tgt) => set({ src, tgt }),
  swapLanguages: () =>
    set((state) => ({
      src: state.tgt,
      tgt: state.src === "auto" ? "en" : state.src
    })),
  addHistory: (item) =>
    set((state) => ({
      history: [item, ...state.history].slice(0, 10)
    })),
  setAuthenticated: (value) => set({ isAuthenticated: value })
}));
