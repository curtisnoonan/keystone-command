import { Link, useRouterState } from "@tanstack/react-router";
import { UserButton, SignedIn, SignedOut } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { ModeBanner } from "./mode-banner";
import { cn } from "@/lib/utils";
import { useCommandView } from "@/lib/hooks/use-command-view";
import { hydrateCommandStore } from "@/lib/store/command-store";
import {
  Compass,
  Menu,
  X,
  Swords,
  Backpack,
  ScrollText,
  Users,
  Calendar,
  Cable,
  Settings,
  Home,
  Shield,
  UserRound,
  Plug,
} from "lucide-react";
import { useEffect, useState } from "react";

const NAV = [
  { to: "/app", label: "Command", icon: Home },
  { to: "/app/weekly", label: "Weekly", icon: Calendar },
  { to: "/app/gear", label: "Gear", icon: Backpack },
  { to: "/app/mythic-plus", label: "Mythic+", icon: Compass },
  { to: "/app/raid", label: "Raid", icon: Swords },
  { to: "/app/logs", label: "Logs", icon: ScrollText },
  { to: "/app/pug", label: "PUG", icon: Users },
  { to: "/app/armory", label: "Armory", icon: Shield },
  { to: "/app/characters", label: "Characters", icon: UserRound },
  { to: "/app/addon", label: "Addon", icon: Cable },
  { to: "/app/connections", label: "Connections", icon: Plug },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const { user, isPending } = useCurrentUserState();
  const envelope = useCommandView();
  useEffect(() => setAuthReady(true), []);
  useEffect(() => {
    void hydrateCommandStore().then(() => setHydrated(true));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
        onClick={(e) => {
          const main = document.getElementById("app-main");
          if (!main) return;
          e.preventDefault();
          main.tabIndex = -1;
          main.focus();
        }}
      >
        Skip to content
      </a>
      <ModeBanner envelope={envelope} />
      <div className="flex min-h-[calc(100dvh-40px)]">
        <aside className="hidden w-60 shrink-0 border-r border-border bg-bg-elevated lg:flex lg:flex-col">
          <Link to="/" className="px-5 py-6 font-display text-xl tracking-tight">
            Keystone Command
          </Link>
          <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Primary">
            {NAV.map((item) => {
              const active = pathname === item.to;
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm",
                    active ? "bg-bg-subtle text-fg" : "text-muted hover:bg-bg-subtle hover:text-fg",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-border p-4 text-xs text-subtle">
            Unofficial fan app. Not affiliated with Blizzard Entertainment.
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 lg:px-8">
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <X className="size-5" aria-hidden />
              ) : (
                <Menu className="size-5" aria-hidden />
              )}
            </button>
            <p className="font-display text-lg lg:hidden">Keystone Command</p>
            <div className="ml-auto flex items-center gap-3" suppressHydrationWarning>
              {!authReady || isPending ? (
                <div className="h-8 w-8 rounded-full bg-bg-subtle" aria-hidden />
              ) : user ? (
                <SignedIn>
                  <UserButton />
                </SignedIn>
              ) : (
                <SignedOut>
                  <Link to="/login" className="text-sm text-accent">
                    Sign in
                  </Link>
                </SignedOut>
              )}
            </div>
          </header>
          {open ? (
            <nav
              className="border-b border-border bg-bg-elevated p-3 lg:hidden"
              aria-label="Mobile"
            >
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex min-h-11 items-center px-3 text-sm"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}
          <main id="app-main" tabIndex={-1} className="flex-1 px-4 py-6 lg:px-8">
            {hydrated ? (
              children
            ) : (
              <>
                <h1 className="font-display text-3xl">
                  {NAV.find((item) => item.to === pathname)?.label ?? "Keystone Command"}
                </h1>
                <p role="status">Loading command state</p>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
