export type OperatingMode =
  "LIVE" | "DEMO" | "DEGRADED" | "ACTIVATION_REQUIRED" | "LOADING" | "ERROR";

export type SourceType = "demo" | "live" | "degraded" | "activation_required" | "loading" | "error";

export type DataSourceStatus =
  | "DEMO_FIXTURE"
  | "LIVE_FRESH"
  | "LIVE_CACHED"
  | "LIVE_STALE"
  | "UNAVAILABLE"
  | "ACTIVATION_REQUIRED"
  | "NEVER_CONNECTED";

export type Freshness =
  "FRESH" | "CACHED" | "STALE" | "UNAVAILABLE" | "NEVER_CONNECTED" | "DEMO_SNAPSHOT";

export type ProviderId = "blizzard" | "raiderio" | "warcraftlogs" | "addon" | "user" | "demo";

export type EvidenceTier = "A" | "B" | "C" | "D";

export type RecommendationMode =
  | "balanced"
  | "maximum-performance"
  | "fastest-gearing"
  | "mythic-plus-push"
  | "raid-progression"
  | "low-time";

export type Role = "tank" | "healer" | "melee" | "ranged";

export type Region = "us" | "eu" | "kr" | "tw" | "cn";

export type Slot =
  | "head"
  | "neck"
  | "shoulder"
  | "back"
  | "chest"
  | "wrist"
  | "hands"
  | "waist"
  | "legs"
  | "feet"
  | "finger1"
  | "finger2"
  | "trinket1"
  | "trinket2"
  | "mainhand"
  | "offhand";

export type UpgradeTrackKey = "adventurer" | "veteran" | "champion" | "hero" | "myth";

export type ScoreWeights = {
  power: number;
  confidence: number;
  feasibility: number;
  time: number;
  mythic: number;
  raid: number;
  survivability: number;
  currency: number;
  milestone: number;
  lockout: number;
};

export type Provenance = {
  provider: ProviderId;
  providerId?: string | number;
  observedAt: string;
  freshness: Freshness;
  confidence: number;
  normalizationVersion: string;
};

export type EquippedItem = {
  slot: Slot;
  itemId: number;
  name: string;
  itemLevel: number;
  track: UpgradeTrackKey;
  rank: number;
  maxRank: number;
  enchanted: boolean;
  enchantName?: string;
  sockets: number;
  filledSockets: number;
  isTier: boolean;
  isCrafted: boolean;
  uniqueEquippedKey?: string;
  stats: Record<string, number>;
  sourceLabel: string;
  provenance: Provenance;
};

export type InventoryItem = EquippedItem & {
  location: "bag" | "bank" | "equipped";
};

export type DungeonRun = {
  dungeonKey: string;
  level: number;
  timed: boolean;
  durationSeconds: number;
  score: number;
  completedAt: string;
  affixes: string[];
  provenance: Provenance;
};

export type DungeonBest = {
  dungeonKey: string;
  bestTimedLevel: number | null;
  bestTimedScore: number;
  bestUntimedLevel: number | null;
  highestCompleted: number;
  timedCount: number;
  untimedCount: number;
};

export type RaidKill = {
  encounterKey: string;
  difficulty: "normal" | "heroic" | "mythic";
  killed: boolean;
  bestPercent?: number;
  pulls?: number;
  provenance: Provenance;
};

export type LogFinding = {
  id: string;
  title: string;
  observation: string;
  provider: ProviderId;
  reportCode?: string;
  fight?: string;
  evidenceAt: string;
  sampleSize?: number;
  confidence: number;
  limitation: string;
  whyItMatters: string;
  nextAction: string;
  role: Role;
};

export type ActionItem = {
  id: string;
  title: string;
  detail: string;
  kind:
    | "dungeon"
    | "raid"
    | "upgrade"
    | "craft"
    | "vault"
    | "logs"
    | "addon"
    | "enchant"
    | "socket"
    | "currency";
  href: string;
  effort: "low" | "medium" | "high";
  why: string;
};

export type GearCandidate = {
  id: string;
  slot: Slot;
  current?: EquippedItem;
  candidateName: string;
  candidateItemId: number;
  candidateIlvl: number;
  source: string;
  difficultyOrKey?: string;
  track: UpgradeTrackKey;
  estimatedGain: string;
  evidenceTier: EvidenceTier;
  simulationState: "none" | "imported" | "estimated";
  confidence: number;
  effort: "low" | "medium" | "high";
  pugFeasibility: "easy" | "moderate" | "stretch";
  lockoutState: "available" | "locked" | "unknown";
  currencyCost?: { crest: string; amount: number } | null;
  dropRateLabel: string;
  why: string;
  nextStep: string;
  score: number;
  components: ScoreComponent[];
  penalties: { reason: string; amount: number }[];
};

export type ScoreComponent = {
  key: string;
  label: string;
  raw: number;
  weight: number;
  contribution: number;
};

export type CharacterIdentity = {
  id: string;
  region: Region;
  realm: string;
  realmSlug: string;
  name: string;
  className: string;
  specName: string;
  role: Role;
  level: number;
  faction: "alliance" | "horde" | "unknown";
  synthetic: boolean;
};

export type NormalizedCharacter = {
  identity: CharacterIdentity;
  itemLevel: number;
  mythicPlusRating: number;
  raid: {
    normal: number;
    heroic: number;
    mythic: number;
    total: number;
  };
  vault: {
    mythicPlusCompletions: number;
    raidBosses: number;
    world: number;
    importedChoices: { slot: string; label: string }[];
  };
  currencies: { key: string; name: string; amount: number }[];
  equipped: EquippedItem[];
  inventory: InventoryItem[];
  dungeonBests: DungeonBest[];
  recentRuns: DungeonRun[];
  raidKills: RaidKill[];
  logFindings: LogFinding[];
  missingEnchantSlots: Slot[];
  missingSocketSlots: Slot[];
  tierPieces: number;
  personalKeystone?: { dungeonKey: string; level: number };
  lockouts: { encounterKey: string; difficulty: string; locked: boolean }[];
  talents: { loadoutName: string; summary: string };
  addonSyncAt?: string;
};

export type ProviderHealth = {
  provider: ProviderId;
  configured: boolean;
  live: boolean;
  lastSuccessAt?: string;
  lastError?: string;
  freshness: Freshness;
  component:
    "HEALTHY" | "DEGRADED" | "UNCONFIGURED" | "ACTIVATION_REQUIRED" | "UNAVAILABLE" | "UNKNOWN";
  rateLimit?: {
    limit?: number;
    remaining?: number;
    resetAt?: string;
    source: "response-header" | "payload" | "unknown";
  };
};

export type LiveSnapshot = {
  character: NormalizedCharacter;
  capturedAt: string;
  providers: ProviderId[];
};
