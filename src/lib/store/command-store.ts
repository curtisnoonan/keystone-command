import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  LiveSnapshot,
  OperatingMode,
  RecommendationMode,
  ScoreWeights,
} from "@/lib/domain/types";
import type { ApplicationRecord } from "@/lib/progression/pug";
import { MODE_WEIGHTS } from "@/lib/recommendations/scoring";

export type CommandState = {
  operatingMode: OperatingMode;
  recommendationMode: RecommendationMode;
  weeklyHours: number;
  timezone: string;
  locale: string;
  risk: "conservative" | "standard" | "stretch";
  weights: ScoreWeights;
  applications: ApplicationRecord[];
  completedObjectiveIds: string[];
  addonPayload: string;
  craftCost: string;
  liveSnapshot: LiveSnapshot | null;
  providerErrors: { provider: string; message: string }[];
  customSessionMinutes: number | null;
  publicProfile: boolean;
  analytics: boolean;
  preferredSpec: string;
  mythicPlusTarget: string;
  raidTarget: string;
  mainCharacter: string;
  enterDemo: () => void;
  requestLive: () => void;
  setDegraded: (errors?: { provider: string; message: string }[]) => void;
  setActivationRequired: () => void;
  setRecommendationMode: (mode: RecommendationMode) => void;
  setWeeklyHours: (hours: number) => void;
  setWeight: (key: keyof ScoreWeights, value: number) => void;
  resetWeights: () => void;
  addApplication: (row: ApplicationRecord) => void;
  updateApplication: (id: string, patch: Partial<ApplicationRecord>) => void;
  deleteApplication: (id: string) => void;
  toggleObjective: (id: string) => void;
  resetObjectives: () => void;
  setAddonPayload: (payload: string) => void;
  setCraftCost: (value: string) => void;
  setLiveSnapshot: (snapshot: LiveSnapshot | null) => void;
  setCustomSessionMinutes: (minutes: number | null) => void;
  setTimezone: (value: string) => void;
  setLocale: (value: string) => void;
  setRisk: (value: "conservative" | "standard" | "stretch") => void;
  setPublicProfile: (value: boolean) => void;
  setAnalytics: (value: boolean) => void;
  setPreferredSpec: (value: string) => void;
  setMythicPlusTarget: (value: string) => void;
  setRaidTarget: (value: string) => void;
  setMainCharacter: (value: string) => void;
  resetDemo: () => void;
};

const initial = {
  operatingMode: "DEMO" as OperatingMode,
  recommendationMode: "balanced" as RecommendationMode,
  weeklyHours: 8,
  timezone: "America/Los_Angeles",
  locale: "en-US",
  risk: "standard" as const,
  weights: { ...MODE_WEIGHTS.balanced },
  applications: [] as ApplicationRecord[],
  completedObjectiveIds: [] as string[],
  addonPayload: "",
  craftCost: "",
  liveSnapshot: null as LiveSnapshot | null,
  providerErrors: [] as { provider: string; message: string }[],
  customSessionMinutes: null as number | null,
  publicProfile: false,
  analytics: false,
  preferredSpec: "Balance",
  mythicPlusTarget: "Keystone Master",
  raidTarget: "AOTC",
  mainCharacter: "Nyxara Hollowsong",
};

export const useCommandStore = create<CommandState>()(
  persist(
    (set, get) => ({
      ...initial,
      enterDemo: () => set({ operatingMode: "DEMO" }),
      requestLive: () =>
        set({ operatingMode: get().liveSnapshot ? "LIVE" : "ACTIVATION_REQUIRED" }),
      setDegraded: (providerErrors) =>
        set({
          operatingMode: "DEGRADED",
          providerErrors: providerErrors ?? [
            { provider: "blizzard", message: "Provider unavailable" },
          ],
        }),
      setActivationRequired: () => set({ operatingMode: "ACTIVATION_REQUIRED" }),
      setRecommendationMode: (recommendationMode) =>
        set({ recommendationMode, weights: { ...MODE_WEIGHTS[recommendationMode] } }),
      setWeeklyHours: (weeklyHours) => set({ weeklyHours }),
      setWeight: (key, value) => set({ weights: { ...get().weights, [key]: value } }),
      resetWeights: () => set({ weights: { ...MODE_WEIGHTS[get().recommendationMode] } }),
      addApplication: (row) =>
        set((s) => ({ applications: [row, ...s.applications].slice(0, 50) })),
      updateApplication: (id, patch) =>
        set((s) => ({
          applications: s.applications.map((row) => (row.id === id ? { ...row, ...patch } : row)),
        })),
      deleteApplication: (id) =>
        set((s) => ({ applications: s.applications.filter((row) => row.id !== id) })),
      toggleObjective: (id) =>
        set((s) => ({
          completedObjectiveIds: s.completedObjectiveIds.includes(id)
            ? s.completedObjectiveIds.filter((x) => x !== id)
            : [...s.completedObjectiveIds, id],
        })),
      resetObjectives: () => set({ completedObjectiveIds: [] }),
      setAddonPayload: (addonPayload) => set({ addonPayload }),
      setCraftCost: (craftCost) => set({ craftCost }),
      setLiveSnapshot: (liveSnapshot) =>
        set({ liveSnapshot, operatingMode: liveSnapshot ? "LIVE" : "ACTIVATION_REQUIRED" }),
      setCustomSessionMinutes: (customSessionMinutes) => set({ customSessionMinutes }),
      setTimezone: (timezone) => set({ timezone }),
      setLocale: (locale) => set({ locale }),
      setRisk: (risk) => set({ risk }),
      setPublicProfile: (publicProfile) => set({ publicProfile }),
      setAnalytics: (analytics) => set({ analytics }),
      setPreferredSpec: (preferredSpec) => set({ preferredSpec }),
      setMythicPlusTarget: (mythicPlusTarget) => set({ mythicPlusTarget }),
      setRaidTarget: (raidTarget) => set({ raidTarget }),
      setMainCharacter: (mainCharacter) => set({ mainCharacter }),
      resetDemo: () => set({ ...initial, weights: { ...MODE_WEIGHTS.balanced } }),
    }),
    {
      name: "keystone-command-state",
      skipHydration: true,
      partialize: (state) => ({
        operatingMode: state.operatingMode,
        recommendationMode: state.recommendationMode,
        weeklyHours: state.weeklyHours,
        timezone: state.timezone,
        locale: state.locale,
        risk: state.risk,
        weights: state.weights,
        applications: state.applications,
        completedObjectiveIds: state.completedObjectiveIds,
        addonPayload: state.addonPayload,
        craftCost: state.craftCost,
        liveSnapshot: state.liveSnapshot,
        providerErrors: state.providerErrors,
        customSessionMinutes: state.customSessionMinutes,
        publicProfile: state.publicProfile,
        analytics: state.analytics,
        preferredSpec: state.preferredSpec,
        mythicPlusTarget: state.mythicPlusTarget,
        raidTarget: state.raidTarget,
        mainCharacter: state.mainCharacter,
      }),
    },
  ),
);

let hydrateInflight: Promise<void> | null = null;

export function hydrateCommandStore(): Promise<void> {
  if (useCommandStore.persist.hasHydrated()) return Promise.resolve();
  if (hydrateInflight) return hydrateInflight;
  hydrateInflight = Promise.resolve(useCommandStore.persist.rehydrate()).then(() => {
    hydrateInflight = null;
  });
  return hydrateInflight;
}
