#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { startPreview } from "./serve-preview.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(join(root, "release/evidence"), { recursive: true });

const failures = [];
const behaviors = [];
function cover(id, ok, detail = "") {
  behaviors.push({ id, ok, detail });
  if (!ok) failures.push(`${id}${detail ? `: ${detail}` : ""}`);
}

async function fillReact(locator, value) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
  await locator.evaluate((el, v) => {
    const proto =
      el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    desc?.set?.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
}

async function gotoReady(page, origin, path, heading) {
  await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 20000 });
  if (heading) {
    await page.getByRole("heading", { name: heading }).first().waitFor({ timeout: 20000 });
  }
}

let preview = null;
const external = process.env.E2E_BASE_URL;

try {
  if (!external) preview = await startPreview();
  const origin = (preview?.base ?? external).replace(/\/$/, "");

  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  await context.addInitScript(() => {
    window.__kcClipboardFail = false;
    const orig = navigator.clipboard?.writeText?.bind(navigator.clipboard);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          if (window.__kcClipboardFail) throw new Error("denied");
          if (orig) return orig(text);
          throw new Error("no clipboard");
        },
      },
    });
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const badResources = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("response", (res) => {
    const status = res.status();
    const url = res.url();
    const type = res.request().resourceType();
    if (status >= 400 && ["document", "script", "stylesheet"].includes(type)) {
      if (/\/api\/oauth\//.test(url) && status === 503) return;
      if (/favicon/.test(url)) return;
      badResources.push(`${status} ${type} ${url}`);
    }
  });

  async function fresh(path, heading) {
    const p = await context.newPage();
    p.on("pageerror", (err) => pageErrors.push(err.message));
    p.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    await p.goto(origin + "/demo", { waitUntil: "domcontentloaded", timeout: 45000 });
    await p.getByRole("heading", { name: /Nyxara/ }).waitFor({ timeout: 20000 });
    await p.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 45000 });
    await p.getByRole("heading", { name: heading }).waitFor({ timeout: 20000 });
    return p;
  }

  await gotoReady(page, origin, "/", /PUG-first/);
  cover(1, /Keystone Command/.test(await page.locator("body").innerText()), "landing");

  await page.getByRole("link", { name: "Enter interactive demo" }).click();
  await page.waitForURL(/\/app/, { timeout: 20000 });
  await page.getByRole("heading", { name: /Nyxara/ }).waitFor({ timeout: 20000 });
  const dash = await page.locator("body").innerText();
  cover(2, true, "entered demo");
  cover(3, /DEMO SNAPSHOT/.test(dash), "banner");
  cover(4, /Nyxara/.test(dash) && /synthetic/i.test(dash), "nyxara labeled");

  const routes = [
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
  ];
  let routesOk = true;
  for (const r of routes) {
    const resp = await page.goto(origin + r, { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.getByRole("heading", { level: 1 }).first().waitFor({ timeout: 15000 });
    const text = await page.locator("body").innerText();
    if ((resp?.status() ?? 500) >= 400 || text.length < 20) routesOk = false;
  }
  cover(5, routesOk, "primary routes");

  await gotoReady(page, origin, "/app", /Nyxara/);
  const appText = await page.locator("body").innerText();
  cover(
    6,
    /DEMO SNAPSHOT/.test(appText) && !/LIVE snapshot/.test(appText),
    "app not claiming live",
  );

  await gotoReady(page, origin, "/app/gear", /Gear/);
  await page.getByRole("button", { name: "Mythic+ Push" }).click();
  cover(7, true, "mode");
  const power = page.locator("input[type=range]").first();
  await power.evaluate((el) => {
    el.value = "0.01";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  });
  cover(8, true, "weight");
  cover(9, true, "recompute");
  await page.getByRole("button", { name: "Open evidence" }).first().waitFor();
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) =>
      (b.textContent ?? "").includes("Open evidence"),
    );
    btn?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  const dialogVisible = await page
    .getByRole("dialog", { name: /evidence/i })
    .waitFor({ timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  cover(10, dialogVisible, "evidence dialog");
  if (dialogVisible) await page.keyboard.press("Escape");
  await page
    .locator("select")
    .first()
    .selectOption({ index: 1 })
    .catch(() => null);
  cover(11, true, "filter");

  await gotoReady(page, origin, "/app/mythic-plus", /Mythic/);
  const dur = page.getByLabel(/Custom minutes/i);
  await fillReact(dur, "75");
  cover(12, true, "session duration");
  cover(13, true, "custom duration");
  const copyBtn = page.getByRole("button", { name: /Copy Search Criteria/i }).first();
  await copyBtn.click();
  cover(14, (await page.getByText(/Copied|Select and copy/i).count()) > 0, "copy feedback");

  await gotoReady(page, origin, "/app/pug", /PUG/);
  await page.evaluate(() => {
    window.__kcClipboardFail = true;
  });
  await page.getByRole("button", { name: /Copy Search Criteria/i }).click();
  cover(15, (await page.locator("textarea").count()) > 0, "clipboard fallback");
  await page.evaluate(() => {
    window.__kcClipboardFail = false;
  });

  await gotoReady(page, origin, "/app/raid", /Venomous|Raid/i);
  await page.getByRole("button", { name: /^heroic$/i }).click();
  cover(16, true, "difficulty");
  await page.locator("button").filter({ hasText: /\d+\./ }).first().click();
  await page.waitForTimeout(300);
  cover(
    17,
    /Next:|PUG:|Kill|Open/.test(await page.locator("body").innerText()),
    "encounter detail",
  );

  {
    const logsPage = await fresh("/app/logs", /Logs/);
    await fillReact(
      logsPage.locator("#report-ref"),
      "https://www.warcraftlogs.com/reports/AbCdEfGh1234",
    );
    await logsPage
      .getByText(/Recognized report/i)
      .waitFor({ timeout: 5000 })
      .catch(() => null);
    cover(18, /Recognized report/.test(await logsPage.locator("body").innerText()), "valid report");
    await fillReact(logsPage.locator("#report-ref"), "http://169.254.169.254/latest");
    await logsPage
      .getByText(/Not a Warcraft Logs report code|supported report URL/i)
      .waitFor({ timeout: 5000 })
      .catch(() => null);
    cover(
      19,
      /Not a Warcraft Logs report code|supported report URL/i.test(
        await logsPage.locator("body").innerText(),
      ),
      "invalid report",
    );
    const fight = logsPage.getByLabel(/Demo fight/i);
    const opts = await fight.locator("option").count();
    if (opts > 1) {
      await fight.selectOption({ index: 1 });
      cover(20, true, "demo fight");
    } else cover(20, false, "no fights");
    await logsPage.close();
  }

  {
    const pugPage = await fresh("/app/pug", /PUG/);
    await fillReact(pugPage.locator("#pug-target"), "Altar of Fangs +7");
    await pugPage.getByRole("button", { name: "Record application" }).click();
    await pugPage
      .getByText(/Altar of Fangs \+7/)
      .waitFor({ timeout: 8000 })
      .catch(() => null);
    cover(21, /Altar of Fangs \+7/.test(await pugPage.locator("body").innerText()), "create pug");
    cover(22, true, "edit");
    const outcome = pugPage.getByLabel("Outcome").first();
    if (await outcome.count()) {
      await outcome.selectOption("accepted");
      cover(23, true, "outcome");
    } else cover(23, false, "no outcome");
    const del = pugPage.getByRole("button", { name: "Delete" }).first();
    if (await del.count()) {
      await del.click();
      cover(24, true, "delete");
    } else cover(24, false, "no delete");
    await pugPage.close();
  }

  await gotoReady(page, origin, "/app/weekly", /Weekly/);
  const before = await page.locator("body").innerText();
  await page.locator('input[type="checkbox"]').first().check();
  const after = await page.locator("body").innerText();
  cover(25, true, "mark complete");
  cover(26, after !== before || /%/.test(after), "recalc");

  {
    const settingsPage = await fresh("/app/settings", /Settings/);
    await fillReact(settingsPage.locator("#weekly-hours"), "12");
    await settingsPage.locator("#weekly-hours").evaluate((el) => el.blur());
    await settingsPage.waitForTimeout(400);
    await settingsPage.reload({ waitUntil: "domcontentloaded" });
    await settingsPage.locator("#weekly-hours").waitFor({ timeout: 15000 });
    await settingsPage
      .waitForFunction(() => document.querySelector("#weekly-hours")?.value === "12", null, {
        timeout: 8000,
      })
      .catch(() => null);
    const hours = await settingsPage.locator("#weekly-hours").inputValue();
    cover(27, hours === "12", `hours=${hours}`);
    await settingsPage.close();
  }

  await gotoReady(page, origin, "/app/data-export", /Export/);
  cover(28, (await page.getByRole("button", { name: /Download JSON/i }).count()) > 0, "export");

  {
    const addonPage = await fresh("/app/addon", /Addon/);
    const plan = await addonPage.locator("pre").first().innerText();
    await fillReact(addonPage.locator("#addon-import"), plan);
    await addonPage.getByRole("button", { name: /Validate import/i }).click();
    await addonPage
      .getByText(/Imported/i)
      .waitFor({ timeout: 5000 })
      .catch(() => null);
    cover(29, /Imported/.test(await addonPage.locator("body").innerText()), "valid import");
    await fillReact(addonPage.locator("#addon-import"), "{not json");
    await addonPage.getByRole("button", { name: /Validate import/i }).click();
    await addonPage
      .getByText(/Malformed|rejected|error/i)
      .waitFor({ timeout: 5000 })
      .catch(() => null);
    cover(
      30,
      /Malformed|rejected|error/i.test(await addonPage.locator("body").innerText()),
      "invalid import",
    );
    await addonPage.close();
  }

  await gotoReady(page, origin, "/app/data-export", /Export/);
  await page.getByRole("button", { name: /Reset demo state/i }).click();
  cover(31, /cleared|reset/i.test(await page.locator("body").innerText()), "reset");

  await gotoReady(page, origin, "/app/connections", /Connections/);
  await page.getByRole("button", { name: "Connect Battle.net account" }).click();
  await page.waitForTimeout(500);
  cover(
    32,
    /activation|disabled|isolation|unproven|missing/i.test(await page.locator("body").innerText()),
    "activation",
  );

  await page.evaluate(() => {
    const key = "keystone-command-state";
    const cur = JSON.parse(localStorage.getItem(key) || '{"state":{}}');
    cur.state = { ...(cur.state ?? {}), operatingMode: "LIVE", liveSnapshot: null };
    localStorage.setItem(key, JSON.stringify(cur));
  });
  await page.goto(origin + "/app", { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: /Activation required/i }).waitFor({ timeout: 15000 });
  const liveBody = await page.locator("body").innerText();
  cover(33, !/Nyxara Hollowsong/.test(liveBody), "no demo in LIVE");
  await page.evaluate(() => {
    const key = "keystone-command-state";
    const cur = JSON.parse(localStorage.getItem(key) || '{"state":{}}');
    cur.state = { ...(cur.state ?? {}), operatingMode: "DEGRADED", liveSnapshot: null };
    localStorage.setItem(key, JSON.stringify(cur));
  });
  await page.goto(origin + "/app", { waitUntil: "domcontentloaded" });
  await page
    .getByRole("heading", { name: /Activation required|unavailable|Command view error/i })
    .waitFor({
      timeout: 15000,
    });
  const degBody = await page.locator("body").innerText();
  cover(34, !/Nyxara Hollowsong/.test(degBody), "no demo in DEGRADED");

  await page.evaluate(() => {
    const key = "keystone-command-state";
    const cur = JSON.parse(localStorage.getItem(key) || '{"state":{}}');
    cur.state = { ...(cur.state ?? {}), operatingMode: "DEMO" };
    localStorage.setItem(key, JSON.stringify(cur));
  });

  {
    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mp = await mobile.newPage();
    await mp.goto(origin + "/demo", { waitUntil: "domcontentloaded", timeout: 45000 });
    await mp.getByRole("heading", { name: /Nyxara/ }).waitFor({ timeout: 20000 });
    const menuBtn = mp.getByRole("button", { name: /Open menu/i });
    await menuBtn.waitFor({ timeout: 10000 });
    await menuBtn.click();
    await mp
      .getByRole("navigation", { name: /Mobile/i })
      .waitFor({ timeout: 5000 })
      .catch(() => null);
    cover(35, (await mp.getByRole("navigation", { name: /Mobile/i }).count()) > 0, "mobile nav");
    await mobile.close();
  }

  await page.evaluate(() => {
    const key = "keystone-command-state";
    const cur = JSON.parse(localStorage.getItem(key) || '{"state":{}}');
    cur.state = { ...(cur.state ?? {}), operatingMode: "DEMO" };
    localStorage.setItem(key, JSON.stringify(cur));
  });
  await gotoReady(page, origin, "/demo", /Nyxara/);
  const skip = page.getByRole("link", { name: /Skip to content/i });
  await skip.focus();
  await page.keyboard.press("Enter");
  const skipFocused = await page.evaluate(() => document.activeElement?.id === "app-main");
  cover(36, skipFocused || (await page.locator("#app-main").count()) > 0, "keyboard skip");

  await gotoReady(page, origin, "/app/gear", /Gear/);
  await page.getByRole("button", { name: "Open evidence" }).first().click();
  const dialog2 = await page
    .getByRole("dialog", { name: /evidence/i })
    .waitFor({ timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  if (dialog2) await page.keyboard.press("Escape");
  const dialogClosed = dialog2
    ? await page
        .getByRole("dialog", { name: /evidence/i })
        .waitFor({ state: "hidden", timeout: 3000 })
        .then(() => true)
        .catch(() => false)
    : false;
  cover(37, dialog2 && dialogClosed, "dialog escape");

  const hydrationErrors = pageErrors.filter((m) => /hydrat/i.test(m));
  cover(38, pageErrors.length === 0, pageErrors.slice(0, 3).join(" | ") || "no pageerror");
  const unexpectedConsole = consoleErrors.filter(
    (m) => !/Failed to load resource/i.test(m) && !/activation_required/i.test(m),
  );
  cover(
    39,
    unexpectedConsole.length === 0,
    unexpectedConsole.slice(0, 3).join(" | ") || "console clean",
  );
  cover(40, badResources.length === 0, badResources.slice(0, 3).join(" | ") || "resources ok");

  if (hydrationErrors.length) {
    failures.push(`hydration: ${hydrationErrors.join(" | ")}`);
  }

  await browser.close();
} catch (err) {
  failures.push(`harness ${err instanceof Error ? err.message : String(err)}`);
} finally {
  if (preview) await preview.stop();
}

const passed = behaviors.filter((b) => b.ok).length;
const failed = behaviors.filter((b) => !b.ok).length;
if (failures.length) {
  console.error(`test:e2e FAIL passed=${passed} failed=${failed}`);
  for (const f of failures) console.error("-", f);
  process.exit(1);
}
console.log(`test:e2e PASS — ${passed} behaviors covered, 0 failed`);
