#!/usr/bin/env node
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { startPreview } from "./serve-preview.mjs";

const routes = [
  "/",
  "/demo",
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
  "/about",
  "/data-sources",
  "/methodology",
  "/status",
  "/privacy",
  "/terms",
];

let preview = null;
const external = process.env.A11Y_BASE_URL ?? process.env.E2E_BASE_URL;
try {
  if (!external) preview = await startPreview();
  const origin = (preview?.base ?? external).replace(/\/$/, "");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const violations = [];
  for (const path of routes) {
    const page = await context.newPage();
    await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 20000 });
    const results = await new AxeBuilder({ page }).analyze();
    for (const v of results.violations) {
      if (v.impact === "critical" || v.impact === "serious") {
        violations.push(`${path}: ${v.id} (${v.impact}) ${v.help}`);
      }
    }
    await page.close();
  }
  await context.close();
  await browser.close();
  if (violations.length) {
    console.error(`test:a11y FAIL — ${violations.length} critical/serious`);
    for (const v of violations) console.error("-", v);
    process.exit(1);
  }
  console.log(`test:a11y PASS — axe-core, 0 critical/serious on ${routes.length} routes`);
} catch (err) {
  console.error("test:a11y FAIL", err instanceof Error ? err.message : err);
  process.exit(1);
} finally {
  if (preview) await preview.stop();
}
