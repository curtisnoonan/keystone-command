import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { hydrateCommandStore, useCommandStore } from "@/lib/store/command-store";
import { Compass, Menu, Swords, Backpack, Users, X } from "lucide-react";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({ component: Home });

const LINKS = [
  { to: "/about", label: "About" },
  { to: "/methodology", label: "Methodology" },
  { to: "/data-sources", label: "Data sources" },
  { to: "/status", label: "Status" },
] as const;

function Home() {
  const enterDemo = useCommandStore((s) => s.enterDemo);
  const setActivation = useCommandStore((s) => s.setActivationRequired);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    void hydrateCommandStore();
  }, []);
  return (
    <main id="main" className="min-h-dvh bg-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
        onClick={(e) => {
          const main = document.getElementById("main-content");
          if (!main) return;
          e.preventDefault();
          main.tabIndex = -1;
          main.focus();
        }}
      >
        Skip to content
      </a>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-5">
        <span className="font-display text-xl">Keystone Command</span>
        <nav className="hidden items-center gap-4 text-sm text-muted md:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to}>
              {l.label}
            </Link>
          ))}
          <Link to="/login" className="text-accent">
            Sign in
          </Link>
        </nav>
        <div className="flex items-center gap-2 md:hidden">
          <Link to="/login" className="text-sm text-accent">
            Sign in
          </Link>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </header>
      {open ? (
        <nav
          className="border-b border-border bg-bg-elevated px-4 py-3 md:hidden"
          aria-label="Mobile"
        >
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="flex min-h-11 items-center text-sm"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      ) : null}
      <section
        id="main-content"
        tabIndex={-1}
        className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2 lg:items-center"
      >
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-[0.22em] text-accent">Midnight Season 2</p>
          <h1 className="font-display text-4xl leading-tight md:text-6xl">
            PUG-first progression for The Venomous Abyss.
          </h1>
          <p className="max-w-xl text-muted">
            Gear upgrades, Mythic+ planning, raid targets, Logs Coach, and Group Finder assistance —
            player-controlled, never automated. The interactive demo uses Nyxara Hollowsong, a
            synthetic Balance Druid, and is labeled as a demo snapshot.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/demo" onClick={() => enterDemo()} className={buttonVariants()}>
              Enter interactive demo
            </Link>
            <Link
              to="/app/characters"
              onClick={() => setActivation()}
              className={buttonVariants({ variant: "secondary" })}
            >
              Connect a real character
            </Link>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-accent">
            <Link to="/data-sources">View data sources</Link>
            <Link to="/methodology">Review methodology</Link>
            <Link to="/status">View provider status</Link>
          </div>
          <p className="text-xs text-subtle">
            Keystone Command is an unofficial fan application and is not affiliated with, endorsed
            by, or sponsored by Blizzard Entertainment. World of Warcraft, Warcraft, Battle.net, and
            related marks are trademarks of Blizzard Entertainment.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {[
            {
              icon: Backpack,
              t: "Gear engine",
              d: "Owned upgrades before crest dumps. Evidence tiers, not fake sims.",
            },
            {
              icon: Compass,
              t: "Next key",
              d: "Fill the weak dungeon. Rating is estimated, never guaranteed.",
            },
            {
              icon: Swords,
              t: "Raid PUG plan",
              d: "Normal and Heroic first. AOTC is a goal, not a promise.",
            },
            {
              icon: Users,
              t: "Group Finder",
              d: "Copy search criteria. You click Blizzard’s buttons.",
            },
          ].map((x) => (
            <li key={x.t} className="rounded-xl border border-border bg-card p-4">
              <x.icon className="mb-3 size-5 text-accent" aria-hidden />
              <h2 className="font-medium">{x.t}</h2>
              <p className="mt-1 text-sm text-muted">{x.d}</p>
            </li>
          ))}
        </ul>
      </section>
      <footer className="mx-auto flex max-w-6xl flex-wrap gap-4 px-4 pb-12 text-xs text-subtle">
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/data-sources">Data sources</Link>
        <Link to="/methodology">Methodology</Link>
      </footer>
    </main>
  );
}
