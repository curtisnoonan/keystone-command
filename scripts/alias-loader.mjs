import { pathToFileURL, fileURLToPath } from "node:url";
import { join, dirname, extname } from "node:path";
import { existsSync } from "node:fs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function tryFile(base) {
  const candidates = [
    base,
    base + ".ts",
    base + ".tsx",
    base + ".js",
    base + ".mjs",
    join(base, "index.ts"),
  ];
  for (const file of candidates) {
    if (existsSync(file) && !file.endsWith("/")) return file;
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const found = tryFile(join(root, "src", specifier.slice(2)));
    if (found) return { url: pathToFileURL(found).href, shortCircuit: true };
  }
  if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    !extname(specifier) &&
    context.parentURL
  ) {
    const parent = dirname(fileURLToPath(context.parentURL));
    const found = tryFile(join(parent, specifier));
    if (found) return { url: pathToFileURL(found).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}
