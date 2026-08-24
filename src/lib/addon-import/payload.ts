export type AddonPlan = {
  schemaVersion: number;
  generatedAt: string;
  region: string;
  realm: string;
  character: string;
  payload: {
    actions: string[];
    dungeons: string[];
    bosses: string[];
  };
  checksum: string;
};

const MAX = 4000;

export function checksumOf(body: string): string {
  let h = 2166136261;
  for (let i = 0; i < body.length; i += 1) {
    h ^= body.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

export function buildAddonPlanPayload(input: {
  region: string;
  realm: string;
  character: string;
  actions: string[];
  dungeons: string[];
  bosses: string[];
}): string {
  const unsigned = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    region: input.region,
    realm: input.realm,
    character: input.character,
    payload: {
      actions: input.actions,
      dungeons: input.dungeons,
      bosses: input.bosses,
    },
  };
  const body = JSON.stringify(unsigned);
  return JSON.stringify({ ...unsigned, checksum: checksumOf(body) });
}

export function parseAddonPayload(
  raw: string,
): { ok: true; data: { kind: string } } | { ok: false; error: string } {
  if (!raw.trim()) return { ok: false, error: "Empty payload" };
  if (raw.length > MAX) return { ok: false, error: "Payload exceeds length limit" };
  if (/function\s*\(|loadstring|RunScript/i.test(raw)) {
    return { ok: false, error: "Executable Lua is rejected" };
  }
  try {
    const json = JSON.parse(raw) as AddonPlan;
    if (json.schemaVersion !== 1) return { ok: false, error: "Unsupported schema version" };
    const { checksum, ...rest } = json;
    const expected = checksumOf(JSON.stringify(rest));
    if (checksum !== expected) return { ok: false, error: "Checksum mismatch" };
    return { ok: true, data: { kind: "plan" } };
  } catch {
    return { ok: false, error: "Malformed JSON" };
  }
}
