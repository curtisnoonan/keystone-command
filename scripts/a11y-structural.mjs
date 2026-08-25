#!/usr/bin/env node
import { chromium } from "playwright";

const base = (
  process.env.A11Y_BASE_URL ??
  process.env.E2E_BASE_URL ??
  "http://127.0.0.1:8080"
).replace(/\/$/, "");

let reachable = false;
try {
  const res = await fetch(base + "/api/health", { signal: AbortSignal.timeout(4000) });
  reachable = res.ok;
} catch {
  reachable = false;
}
if (!reachable) {
  console.error("test:a11y:structural FAIL — app server not reachable");
  process.exit(1);
}

const routes = [
  "/",
  "/about",
  "/privacy",
  "/terms",
  "/status",
  "/login",
  "/app",
  "/app/gear",
  "/app/mythic-plus",
  "/app/raid",
  "/app/logs",
  "/app/pug",
  "/app/weekly",
  "/app/addon",
  "/app/characters",
  "/app/armory",
  "/app/connections",
  "/app/settings",
  "/app/data-export",
  "/data-sources",
  "/methodology",
];
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const critical = [];

for (const path of routes) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(base + path, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 20000 });
  const issues = await page.evaluate(() => {
    const out = [];
    if (!document.documentElement.lang) out.push("html lang missing");
    if (!document.querySelector("h1")) out.push("no h1");
    if (!document.querySelector("main")) out.push("no main landmark");
    for (const btn of document.querySelectorAll("button")) {
      const name = (
        btn.getAttribute("aria-label") ||
        btn.getAttribute("aria-labelledby") ||
        btn.textContent ||
        ""
      ).trim();
      if (!name) out.push("unnamed button");
    }
    for (const a of document.querySelectorAll("a")) {
      const name = (a.getAttribute("aria-label") || a.textContent || "").trim();
      const hasAltImg = Boolean(a.querySelector("img[alt]"));
      if (!name && !hasAltImg && a.getAttribute("href")) out.push("unnamed link");
    }
    for (const img of document.querySelectorAll("img")) {
      if (!img.hasAttribute("alt")) out.push("img missing alt");
    }
    if (document.querySelector("button a, a button")) out.push("nested button-in-link");
    return out;
  });
  for (const issue of issues) critical.push(`${path}: ${issue}`);
  await page.close();
}

await browser.close();

if (critical.length) {
  console.error(`test:a11y:structural FAIL — ${critical.length}`);
  for (const c of critical) console.error("-", c);
  process.exit(1);
}
console.log(`test:a11y:structural PASS — ${routes.length} routes`);
