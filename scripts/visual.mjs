#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { startPreview } from "./serve-preview.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "release/evidence");
mkdirSync(out, { recursive: true });

const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "wide", width: 1680, height: 1050 },
];
const pages = [
  ["landing", "/"],
  ["command", "/app"],
  ["gear", "/app/gear"],
  ["mythic", "/app/mythic-plus"],
  ["raid", "/app/raid"],
  ["logs", "/app/logs"],
  ["pug", "/app/pug"],
  ["weekly", "/app/weekly"],
  ["connections", "/app/connections"],
];

let preview = null;
const external = process.env.VISUAL_BASE_URL ?? process.env.E2E_BASE_URL ?? "http://127.0.0.1:8080";
try {
  let origin = external.replace(/\/$/, "");
  try {
    const res = await fetch(origin + "/api/health", { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error("unhealthy");
  } catch {
    preview = await startPreview();
    origin = preview.base.replace(/\/$/, "");
  }
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  let count = 0;
  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    for (const [name, path] of pages) {
      await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(300);
      await page.screenshot({ path: join(out, `${name}-${vp.name}.png`), fullPage: true });
      count += 1;
    }
    if (vp.name === "mobile") {
      await page.goto(origin + "/app", { waitUntil: "domcontentloaded" });
      const menu = page.getByRole("button", { name: /Open menu/i });
      if (await menu.count()) {
        await menu.click();
        await page.screenshot({ path: join(out, "mobile-menu.png") });
        count += 1;
      }
    }
    await page.close();
  }
  await browser.close();
  console.log(`test:visual PASS — ${count} screenshots in release/evidence`);
} catch (err) {
  console.error("test:visual FAIL", err instanceof Error ? err.message : err);
  process.exit(1);
} finally {
  if (preview) await preview.stop();
}
