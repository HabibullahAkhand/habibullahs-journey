import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-green">404</p>
      <h1 className="mt-4 font-display text-4xl text-ink">Page not found</h1>
      <p className="mt-3 text-muted">This entry doesn&apos;t exist, or hasn&apos;t been written yet.</p>
      <Link
        href="/"
        className="mt-8 rounded-full border border-border px-6 py-2.5 font-mono text-xs uppercase tracking-widest text-muted hover:border-green hover:text-green"
      >
        ← Back home
      </Link>
    </div>
  );
}
