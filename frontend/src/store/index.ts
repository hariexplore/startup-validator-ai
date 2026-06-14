import { create } from "zustand";
import type { Validation } from "@/types";

interface AppState {
  currentValidation: Validation | null;
  setCurrentValidation: (v: Validation | null) => void;
  pollingId: number | null;
  setPollingId: (id: number | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentValidation: null,
  setCurrentValidation: (v) => set({ currentValidation: v }),
  pollingId: null,
  setPollingId: (id) => set({ pollingId: id }),
}));
