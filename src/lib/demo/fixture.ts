import type {
  DungeonBest,
  DungeonRun,
  EquippedItem,
  LogFinding,
  NormalizedCharacter,
  Provenance,
  RaidKill,
  Slot,
} from "@/lib/domain/types";
import { getSeasonManifest } from "@/lib/season/manifest";

const demoProv = (at = "2026-08-24T16:00:00Z"): Provenance => ({
  provider: "demo",
  observedAt: at,
  freshness: "FRESH",
  confidence: 1,
  normalizationVersion: "1.0.0",
});

function item(
  slot: Slot,
  id: number,
  name: string,
  itemLevel: number,
  track: EquippedItem["track"],
  rank: number,
  extra: Partial<EquippedItem> = {},
): EquippedItem {
  return {
    slot,
    itemId: id,
    name,
    itemLevel,
    track,
    rank,
    maxRank: 6,
    enchanted:
      slot === "mainhand" ||
      slot === "back" ||
      slot === "chest" ||
      slot === "legs" ||
      slot === "wrist",
    sockets: slot === "neck" || slot === "finger1" || slot === "finger2" ? 1 : 0,
    filledSockets: slot === "neck" ? 0 : slot === "finger1" || slot === "finger2" ? 1 : 0,
    isTier: slot === "head" || slot === "hands",
    isCrafted: false,
    stats: { intellect: Math.round(itemLevel * 0.9), haste: 420, mastery: 310 },
    sourceLabel: extra.sourceLabel ?? "Season 2 dungeon",
    provenance: demoProv(),
    ...extra,
  };
}

function best(
  dungeonKey: string,
  timed: number | null,
  timedScore: number,
  untimed: number | null,
  highest: number,
  timedCount: number,
  untimedCount: number,
): DungeonBest {
  return {
    dungeonKey,
    bestTimedLevel: timed,
    bestTimedScore: timedScore,
    bestUntimedLevel: untimed,
    highestCompleted: highest,
    timedCount,
    untimedCount,
  };
}

function run(
  dungeonKey: string,
  level: number,
  timed: boolean,
  durationSeconds: number,
  score: number,
  completedAt: string,
): DungeonRun {
  return {
    dungeonKey,
    level,
    timed,
    durationSeconds,
    score,
    completedAt,
    affixes: ["Xal'atath's Bargain: Pulsar", "Fortified", "Tyrannical", "Xal'atath's Guile"],
    provenance: demoProv(completedAt),
  };
}

function kill(
  encounterKey: string,
  difficulty: RaidKill["difficulty"],
  killed: boolean,
  bestPercent?: number,
): RaidKill {
  return {
    encounterKey,
    difficulty,
    killed,
    bestPercent,
    pulls: killed ? 2 : 6,
    provenance: demoProv(),
  };
}

const findings: LogFinding[] = [
  {
    id: "log-1",
    title: "Starfall dropped during Eclipse",
    observation:
      "In 4 of 6 timed Murder Row runs, Starfall uptime fell below 55% during Lunar Eclipse windows.",
    provider: "demo",
    reportCode: "DEMO1a2b",
    fight: "Pack 3 — Murder Row +8",
    evidenceAt: "2026-08-23T02:14:00Z",
    sampleSize: 6,
    confidence: 0.72,
    limitation: "Fixture analysis on synthetic logs. Not a live Warcraft Logs parse.",
    whyItMatters: "Balance burst windows lose more rating than raw item level at this key range.",
    nextAction: "Review the Murder Row +8 log and keep Starfall rolling through Lunar Eclipse.",
    role: "ranged",
  },
  {
    id: "log-2",
    title: "Avoidable poison from Nek'zali coils",
    observation: "Took 18% of damage as avoidable coil residue on two Normal kills.",
    provider: "demo",
    reportCode: "DEMO9k2p",
    fight: "Nek'zali the Soulcoiler — Normal",
    evidenceAt: "2026-08-22T04:40:00Z",
    sampleSize: 2,
    confidence: 0.64,
    limitation: "Small sample. Movement pattern may be encounter-learn, not a spec issue.",
    whyItMatters: "PUG groups drop ranged first when avoidable damage spikes on opener bosses.",
    nextAction: "Watch coil spawn side on the next Normal Nek'zali pull before extending DoTs.",
    role: "ranged",
  },
  {
    id: "log-3",
    title: "Interrupt coverage on Voidscar Arena",
    observation:
      "Casted only 4 interrupts across a depleted +7. Group missed two healer-stop casts.",
    provider: "demo",
    reportCode: "DEMO3cxq",
    fight: "Voidscar Arena +7 (depleted)",
    evidenceAt: "2026-08-21T01:05:00Z",
    sampleSize: 1,
    confidence: 0.58,
    limitation: "Single run. Solar Beam is a group interrupt, not a personal rotation proof.",
    whyItMatters: "This is the weakest dungeon score and the run that PUG leaders will check.",
    nextAction: "Practice Solar Beam timing on the first two caster packs before another +7.",
    role: "ranged",
  },
];

export const DEMO_BANNER = "DEMO DATA — NOT A REAL CHARACTER";

export function createDemoCharacter(): NormalizedCharacter {
  const equipped: EquippedItem[] = [
    item("head", 910001, "Dreamwatcher's Venomhalo", 305, "hero", 1, {
      isTier: true,
      sourceLabel: "Great Vault / raid tier",
      enchanted: false,
    }),
    item("neck", 910002, "Coil-Strung Amber Pendant", 298, "champion", 3, {
      sockets: 1,
      filledSockets: 0,
      sourceLabel: "Altar of Fangs end-of-run",
    }),
    item("shoulder", 910003, "Fanged Spaulders of the Vale", 302, "champion", 5, {
      isTier: false,
    }),
    item("back", 910004, "Duskcloak of the Coiled Isle", 295, "champion", 2, {
      enchanted: true,
      enchantName: "Enchant Cloak — Chant of Leeching Fangs",
    }),
    item("chest", 910005, "Starfen Warplate Vestment", 305, "hero", 1, {
      isTier: false,
      enchanted: true,
    }),
    item("wrist", 910006, "Bindings of the Lost Explorers", 292, "champion", 1, {
      enchanted: true,
    }),
    item("hands", 910007, "Dreamwatcher's Grasp", 305, "hero", 1, { isTier: true }),
    item("waist", 910008, "Cinch of Pulsar Residue", 298, "champion", 3),
    item("legs", 910009, "Starwoven Legwraps", 302, "champion", 5, { enchanted: true }),
    item("feet", 910010, "Treads of the Blinding Bloom", 295, "champion", 2, {
      enchanted: false,
    }),
    item("finger1", 910011, "Signet of the Twin Fangs", 305, "hero", 1, {
      sockets: 1,
      filledSockets: 1,
      uniqueEquippedKey: "ring",
    }),
    item("finger2", 910012, "Loop of Nalorakk's Den", 298, "champion", 3, {
      sockets: 1,
      filledSockets: 1,
    }),
    item("trinket1", 910013, "Idol of the Coiled Altar", 305, "hero", 1, {
      sourceLabel: "Normal The Coiled Altar",
    }),
    item("trinket2", 910014, "Voidscar Arena Medallion", 295, "champion", 2, {
      sourceLabel: "Voidscar Arena +6",
    }),
    item("mainhand", 910015, "Staff of the Enigmatic Dreamwatcher", 308, "hero", 2, {
      enchanted: true,
      enchantName: "Enchant Weapon — Authority of the Depths",
      sourceLabel: "Heroic raid drop (fixture)",
    }),
    item("offhand", 910016, "Orbit of Falling Stars", 298, "champion", 3),
  ];

  const bagAlt: EquippedItem = item(
    "trinket1",
    910101,
    "Pulsar-Charged Sundial",
    302,
    "champion",
    5,
    {
      sourceLabel: "Bag — Murder Row +8",
    },
  );

  const dungeonBests = [
    best("altar-of-fangs", 8, 248, 9, 9, 4, 1),
    best("murder-row", 8, 244, null, 8, 3, 0),
    best("den-of-nalorakk", 7, 232, 8, 8, 2, 1),
    best("the-blinding-vale", 8, 246, null, 8, 3, 0),
    best("voidscar-arena", 5, 168, 7, 7, 1, 2),
    best("kings-rest", 7, 228, 8, 8, 2, 1),
    best("temple-of-sethraliss", 8, 241, null, 8, 2, 0),
    best("ruby-life-pools", 6, 210, 7, 7, 2, 1),
  ];

  const rating = dungeonBests.reduce((s, d) => s + d.bestTimedScore, 0);

  const raidKills: RaidKill[] = [];
  for (const e of getSeasonManifest().raid.encounters) {
    const normalKill = e.order <= 4;
    const heroicKill = e.order === 1;
    raidKills.push(kill(e.key, "normal", normalKill, normalKill ? 72 : 41));
    raidKills.push(kill(e.key, "heroic", heroicKill, heroicKill ? 64 : undefined));
    raidKills.push(kill(e.key, "mythic", false));
  }

  return {
    identity: {
      id: "demo-nyxara-hollowsong",
      region: "us",
      realm: "Emberwake",
      realmSlug: "emberwake",
      name: "Nyxara Hollowsong",
      className: "Druid",
      specName: "Balance",
      role: "ranged",
      level: 90,
      faction: "alliance",
      synthetic: true,
    },
    itemLevel: 301,
    mythicPlusRating: rating,
    raid: { normal: 4, heroic: 1, mythic: 0, total: 8 },
    vault: {
      mythicPlusCompletions: 4,
      raidBosses: 2,
      world: 1,
      importedChoices: [
        { slot: "dungeon-1", label: "Hero 1/6 staff (key +8)" },
        { slot: "dungeon-2", label: "Hero 1/6 shoulders" },
      ],
    },
    currencies: [
      { key: "champion", name: "Champion Mistcrest", amount: 42 },
      { key: "hero", name: "Hero Mistcrest", amount: 18 },
      { key: "myth", name: "Myth Mistcrest", amount: 0 },
      { key: "veteran", name: "Veteran Mistcrest", amount: 90 },
    ],
    equipped,
    inventory: [
      { ...bagAlt, location: "bag", slot: "trinket1" },
      {
        ...item("feet", 910102, "Runed Boots of Sethraliss", 302, "champion", 5, {
          enchanted: true,
          sourceLabel: "Bag — Temple of Sethraliss +8",
        }),
        location: "bag",
      },
    ],
    dungeonBests,
    recentRuns: [
      run("altar-of-fangs", 8, true, 1688, 248, "2026-08-23T03:12:00Z"),
      run("murder-row", 8, true, 1910, 244, "2026-08-23T02:20:00Z"),
      run("voidscar-arena", 7, false, 2140, 96, "2026-08-21T01:00:00Z"),
      run("the-blinding-vale", 8, true, 1712, 246, "2026-08-22T04:08:00Z"),
    ],
    raidKills,
    logFindings: findings,
    missingEnchantSlots: ["feet"],
    missingSocketSlots: ["neck"],
    tierPieces: 2,
    personalKeystone: { dungeonKey: "voidscar-arena", level: 7 },
    lockouts: getSeasonManifest().raid.encounters.map((e) => ({
      encounterKey: e.key,
      difficulty: "normal",
      locked: e.order <= 4,
    })),
    talents: {
      loadoutName: "Raid / Keys — Keeper",
      summary: "Convoke off, Starlord, Elune's Guidance, dual Eclipse spenders.",
    },
    addonSyncAt: "2026-08-24T15:10:00Z",
  };
}

export const DEMO_AFFIXES = [
  "Xal'atath's Bargain: Pulsar",
  "Fortified",
  "Tyrannical",
  "Xal'atath's Guile",
];

export const DEMO_PERIOD = {
  region: "us" as const,
  period: 1077,
  start: "2026-08-18T15:00:00.000Z",
  end: "2026-08-25T15:00:00.000Z",
  snapshotNote:
    "Frozen demo snapshot of the US period observed 2026-08-24 via Raider.IO /api/v1/periods.",
};
