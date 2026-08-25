import { Link } from "@tanstack/react-router";

export function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <a
        href="#legal-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
      >
        Skip to content
      </a>
      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        <Link to="/">Keystone Command</Link>
      </p>
      <h1 id="legal-content" className="mt-3 font-display text-4xl">
        {title}
      </h1>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted">{children}</div>
    </main>
  );
}
