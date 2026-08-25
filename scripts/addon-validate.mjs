import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "luaparse";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "addon/KeystoneCommandBridge");
const required = ["KeystoneCommandBridge.toc", "Core.lua", "Export.lua", "Import.lua", "UI.lua"];
const errors = [];
for (const f of required) {
  const p = join(dir, f);
  if (!existsSync(p)) errors.push(`missing ${f}`);
}
const toc = readFileSync(join(dir, "KeystoneCommandBridge.toc"), "utf8");
if (!/Interface:\s*120100/.test(toc)) errors.push("interface version");
if (!/Title:\s*Keystone Command Bridge/.test(toc)) errors.push("title");
const luaFiles = required.filter((f) => f.endsWith(".lua"));
const all = required.map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
if (/C_LFGList\.ApplyToGroup|C_LFGList\.Search|CreateMacro|SetOverrideBinding/.test(all)) {
  errors.push("forbidden Group Finder or input automation API");
}
if (/SendHTTP|socket|LuaSocket|RunScript/.test(all)) errors.push("network or execute");
for (const f of luaFiles) {
  try {
    parse(readFileSync(join(dir, f), "utf8"), { luaVersion: "5.1", encodingMode: "pseudo-latin1" });
  } catch (err) {
    errors.push(`${f} lua parse: ${err instanceof Error ? err.message : err}`);
  }
}
if (errors.length) {
  console.error("addon:validate FAIL");
  for (const e of errors) console.error("-", e);
  process.exit(1);
}
console.log("addon:validate PASS — static TOC/API scan and luaparse (not in-game runtime)");
