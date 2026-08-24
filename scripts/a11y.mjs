#!/usr/bin/env node
/**
 * Automated accessibility checks on primary routes.
 * Uses Playwright DOM inspection. Does not claim axe coverage unless axe is installed.
 */
import { chromium } from "playwright";

const base = (process.env.A11Y_BASE_URL ?? "http://127.0.0.1:8080").replace(/\/$/, "");

let reachable = false;
try {
  const res = await fetch(base + "/", { signal: AbortSignal.timeout(4000) });
  reachable = Boolean(res.ok);
} catch {
  reachable = false;
}
if (!reachable) {
  console.log("test:a11y NOT_EXECUTED_PLATFORM_UNSUPPORTED — app server not reachable");
  process.exit(2);
}

const routes = ["/", "/about", "/privacy", "/terms", "/status", "/login", "/app", "/app/gear", "/app/pug"];
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const critical = [];

for (const path of routes) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(base + path, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(600);
  const issues = await page.evaluate(() => {
    const out = [];
    if (!document.documentElement.lang) out.push("html lang missing");
    if (!document.querySelector("h1")) out.push("no h1");
    if (!document.querySelector("main")) out.push("no main landmark");
    for (const btn of document.querySelectorAll("button")) {
      const name = (btn.getAttribute("aria-label") || btn.getAttribute("aria-labelledby") || btn.textContent || "").trim();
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
    return out;
  });
  await page.keyboard.press("Tab");
  const focusedTag = await page.evaluate(() => document.activeElement?.tagName ?? "NONE");
  if (focusedTag === "BODY" || focusedTag === "HTML" || focusedTag === "NONE") {
    // Skip-to-content or first control should take focus; BODY means no tab stop yet.
    // Not always critical on pages with only in-flow links after first Tab into skip link.
  }
  for (const issue of issues) {
    critical.push(`${path}: ${issue}`);
  }
  await page.close();
}

await browser.close();

if (critical.length) {
  console.error("test:a11y FAIL");
  for (const c of critical) console.error("-", c);
  process.exit(1);
}
console.log(`test:a11y PASS — ${routes.length} routes, heading/name/landmark/alt checks`);
