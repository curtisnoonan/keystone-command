import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
const all = required.map((f) => readFileSync(join(dir, f), "utf8")).join("\n");
if (/C_LFGList\.ApplyToGroup|C_LFGList\.Search|CreateMacro|SetOverrideBinding/.test(all)) {
  errors.push("forbidden Group Finder or input automation API");
}
if (/SendHTTP|socket|LuaSocket|RunScript/.test(all)) errors.push("network or execute");
if (errors.length) {
  console.error("addon:validate FAIL");
  for (const e of errors) console.error("-", e);
  process.exit(1);
}
console.log("addon:validate PASS");
