import { createHash } from "node:crypto";

function canonicalize(value: unknown, stripHash: boolean): unknown {
  if (Array.isArray(value)) return value.map((item) => canonicalize(item, false));
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(obj).sort()) {
      if (stripHash && key === "contentHash") continue;
      out[key] = canonicalize(obj[key], false);
    }
    return out;
  }
  return value;
}

export function canonicalSeasonPayload(raw: unknown): string {
  return JSON.stringify(canonicalize(raw, true));
}

export function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

export function computeSeasonContentHash(raw: unknown): string {
  return `sha256:${sha256Hex(canonicalSeasonPayload(raw))}`;
}

export function assertSeasonContentHash(raw: unknown): string[] {
  const declared = (raw as { contentHash?: string })?.contentHash;
  const expected = computeSeasonContentHash(raw);
  if (declared !== expected) {
    return [`contentHash mismatch: declared ${declared ?? "(missing)"} expected ${expected}`];
  }
  return [];
}
