import { Link } from "@tanstack/react-router";

export function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        <Link to="/">Keystone Command</Link>
      </p>
      <h1 className="mt-3 font-display text-4xl">{title}</h1>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted">{children}</div>
    </main>
  );
}
