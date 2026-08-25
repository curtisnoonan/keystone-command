export const DEMO_SENTINELS = [
  "Nyxara Hollowsong",
  "demo-nyxara-hollowsong",
  "910001",
  "910002",
  "910003",
  "910004",
  "910005",
  "910006",
  "910007",
  "910008",
  "910009",
  "910010",
  "910011",
  "910012",
  "910013",
  "910014",
  "910015",
  "910016",
  "910101",
  "910102",
  "DEMO1a2b",
  "DEMO9k2p",
  "DEMO3cxq",
  "app-1",
  "app-2",
  "Xal'atath's Bargain: Pulsar",
  "Dreamwatcher's Venomhalo",
  "Emberwake",
] as const;

export function findDemoSentinels(value: unknown): string[] {
  const dump = JSON.stringify(value);
  return DEMO_SENTINELS.filter((token) => dump.includes(token));
}
