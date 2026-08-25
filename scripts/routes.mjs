#!/usr/bin/env node
import { chromium } from "playwright";

const base = (process.env.E2E_BASE_URL ?? "http://127.0.0.1:8080").replace(/\/$/, "");

let reachable = false;
try {
  const res = await fetch(base + "/api/health", { signal: AbortSignal.timeout(4000) });
  reachable = res.ok;
} catch {
  reachable = false;
}

if (!reachable) {
  console.error("test:routes FAIL — app server not reachable (not a platform skip)");
  process.exit(1);
}

const paths = [
  "/",
  "/about",
  "/data-sources",
  "/methodology",
  "/privacy",
  "/terms",
  "/status",
  "/login",
  "/demo",
  "/app",
  "/app/gear",
  "/app/mythic-plus",
  "/app/raid",
  "/app/logs",
  "/app/pug",
  "/app/weekly",
  "/app/armory",
  "/app/addon",
  "/app/characters",
  "/app/connections",
  "/app/settings",
  "/app/data-export",
];

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const failures = [];
let passed = 0;

for (const p of paths) {
  try {
    const resp = await page.goto(base + p, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(500);
    const text = (
      await page
        .locator("body")
        .innerText()
        .catch(() => "")
    ).trim();
    const status = resp?.status() ?? 0;
    const h1 = await page
      .locator("h1")
      .first()
      .innerText()
      .catch(() => "");
    if (status >= 400 || text.length < 20 || !h1) {
      failures.push(`${p} status ${status} chars ${text.length} h1=${h1 ? "yes" : "no"}`);
    } else {
      passed += 1;
    }
  } catch (err) {
    failures.push(`${p} ${err instanceof Error ? err.message : String(err)}`);
  }
}

await browser.close();

if (failures.length) {
  console.error(`test:routes FAIL passed=${passed} failed=${failures.length}`);
  for (const f of failures) console.error("-", f);
  process.exit(1);
}
console.log(`test:routes PASS — ${passed} routes rendered with heading`);
