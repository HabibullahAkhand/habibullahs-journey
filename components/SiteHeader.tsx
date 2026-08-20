import Link from "next/link";

export default function SiteHeader({ siteName }: { siteName: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link href="/" className="group flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green glow-dot" />
          <span className="font-display text-lg tracking-tight text-ink group-hover:text-green transition-colors">
            {siteName}
          </span>
        </Link>
        <nav className="flex items-center gap-4 font-mono text-[11px] uppercase tracking-widest text-muted sm:gap-8 sm:text-xs">
          <Link href="/" className="link-underline hover:text-ink transition-colors">
            Home
          </Link>
          <Link href="/blog" className="link-underline hover:text-ink transition-colors">
            Blog
          </Link>
          <Link href="/journey" className="link-underline hover:text-ink transition-colors">
            Journey
          </Link>
          <Link href="/archive" className="link-underline hover:text-ink transition-colors">
            Archive
          </Link>
        </nav>
      </div>
    </header>
  );
}
