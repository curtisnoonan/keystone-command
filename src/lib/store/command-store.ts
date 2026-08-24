import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { OperatingMode, RecommendationMode } from "@/lib/domain/types";
import type { ApplicationRecord } from "@/lib/progression/pug";

export type CommandState = {
  operatingMode: OperatingMode;
  recommendationMode: RecommendationMode;
  weeklyHours: number;
  timezone: string;
  locale: string;
  applications: ApplicationRecord[];
  addonPayload: string;
  craftCost: string;
  enterDemo: () => void;
  setLiveDegraded: () => void;
  setRecommendationMode: (mode: RecommendationMode) => void;
  setWeeklyHours: (hours: number) => void;
  addApplication: (row: ApplicationRecord) => void;
  setAddonPayload: (payload: string) => void;
  setCraftCost: (value: string) => void;
};

export const useCommandStore = create<CommandState>()(
  persist(
    (set) => ({
      operatingMode: "DEMO",
      recommendationMode: "balanced",
      weeklyHours: 8,
      timezone: "America/Los_Angeles",
      locale: "en-US",
      applications: [],
      addonPayload: "",
      craftCost: "",
      enterDemo: () => set({ operatingMode: "DEMO" }),
      setLiveDegraded: () => set({ operatingMode: "DEGRADED" }),
      setRecommendationMode: (recommendationMode) => set({ recommendationMode }),
      setWeeklyHours: (weeklyHours) => set({ weeklyHours }),
      addApplication: (row) =>
        set((s) => ({ applications: [row, ...s.applications].slice(0, 50) })),
      setAddonPayload: (addonPayload) => set({ addonPayload }),
      setCraftCost: (craftCost) => set({ craftCost }),
    }),
    { name: "keystone-command-state" },
  ),
);
