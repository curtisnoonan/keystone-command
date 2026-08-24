#!/usr/bin/env node
import { chromium } from "playwright";

const base = (process.env.E2E_BASE_URL ?? "http://127.0.0.1:8080").replace(/\/$/, "");

let reachable = false;
try {
  const res = await fetch(base + "/", { signal: AbortSignal.timeout(4000) });
  reachable = Boolean(res.ok);
} catch {
  reachable = false;
}

if (!reachable) {
  console.log("test:e2e NOT_EXECUTED_PLATFORM_UNSUPPORTED — app server not reachable");
  process.exit(2);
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

for (const p of paths) {
  const url = base + p;
  try {
    const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(700);
    const text = (await page.locator("body").innerText().catch(() => "")).trim();
    const status = resp?.status() ?? 0;
    if (status >= 400 || text.length < 20) {
      failures.push(`${p} empty or error (status ${status}, chars ${text.length})`);
    }
  } catch (err) {
    failures.push(`${p} ${err instanceof Error ? err.message : String(err)}`);
  }
}

await browser.close();

if (failures.length) {
  console.error("test:e2e FAIL");
  for (const f of failures) console.error("-", f);
  process.exit(1);
}
console.log(`test:e2e PASS — ${paths.length} routes`);
