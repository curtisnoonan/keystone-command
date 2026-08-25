#!/usr/bin/env node
import { createServer } from "node:net";
import { spawn } from "node:child_process";
import { dirname, join, delimiter } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function freePort() {
  return new Promise((resolve, reject) => {
    const srv = createServer();
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
    srv.on("error", reject);
  });
}

export async function waitForHealth(base, timeoutMs = 60000) {
  const start = Date.now();
  let last = "";
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(base.replace(/\/$/, "") + "/api/health", {
        signal: AbortSignal.timeout(2000),
      });
      if (res.ok) return;
      last = `HTTP ${res.status}`;
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`health timeout for ${base}: ${last}`);
}

export async function startPreview({ port } = {}) {
  const resolved = port ?? (await freePort());
  const vercel = join(root, ".vercel/output");
  if (!existsSync(vercel) && !existsSync(join(root, ".output"))) {
    throw new Error("production artifact missing — run build first");
  }
  const proc = spawn(
    "node",
    [
      "scripts/with-app-env.mjs",
      "vite",
      "preview",
      "--host",
      "127.0.0.1",
      "--port",
      String(resolved),
    ],
    {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"],
      env: {
        ...process.env,
        PORT: String(resolved),
        PATH: `${join(root, "node_modules", ".bin")}${delimiter}${process.env.PATH ?? ""}`,
      },
    },
  );
  const logs = [];
  proc.stdout?.on("data", (d) => logs.push(String(d)));
  proc.stderr?.on("data", (d) => logs.push(String(d)));
  const base = `http://127.0.0.1:${resolved}`;
  try {
    await waitForHealth(base);
  } catch (err) {
    proc.kill("SIGTERM");
    throw new Error(`${err instanceof Error ? err.message : err}\n${logs.join("")}`);
  }
  return {
    base,
    port: resolved,
    proc,
    logs,
    async stop() {
      if (proc.exitCode != null) return;
      proc.kill("SIGTERM");
      await new Promise((r) => setTimeout(r, 500));
      if (proc.exitCode == null) proc.kill("SIGKILL");
    },
  };
}
