import { createFileRoute, Link } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-6">
      <div className="w-full max-w-md space-y-5 rounded-xl border border-border bg-card p-8">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">Keystone Command</p>
        <h1 className="font-display text-3xl">Sign in</h1>
        <p className="text-sm text-muted">
          App session uses Grok account sign-in. Battle.net is a linked data provider, not the
          long-lived session. Demo mode does not require an account.
        </p>
        {authEnabled ? (
          GROK_PROVIDERS.map((p) => (
            <Button
              key={p.providerId}
              type="button"
              variant="secondary"
              className="w-full"
              onClick={() => signIn(p.providerId, { callbackURL: "/app" })}
            >
              Continue with {p.label}
            </Button>
          ))
        ) : (
          <p className="text-sm text-muted">Sign-in is disabled in this environment.</p>
        )}
        <Link to="/demo" className="block text-center text-sm text-accent">
          Enter demo instead
        </Link>
      </div>
    </main>
  );
}
