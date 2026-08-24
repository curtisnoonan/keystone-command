import { spawnSync } from "node:child_process";

const steps = [
  ["season:validate", ["run", "season:validate"]],
  ["addon:validate", ["run", "addon:validate"]],
  ["addon:package", ["run", "addon:package"]],
  ["security:scan", ["run", "security:scan"]],
  ["test:unit", ["run", "test:unit"]],
  ["test:contracts", ["run", "test:contracts"]],
  ["typecheck", ["run", "typecheck"]],
];

let failed = 0;
for (const [name, args] of steps) {
  const r = spawnSync("npm", args, { stdio: "inherit" });
  if (r.status !== 0) {
    console.error(name, "FAIL");
    failed += 1;
  } else {
    console.log(name, "PASS");
  }
}
if (failed) process.exit(1);
console.log("verify PASS");
