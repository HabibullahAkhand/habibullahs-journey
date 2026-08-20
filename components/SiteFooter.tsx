import Link from "next/link";

export default function SiteFooter({
  siteName,
  linkedinUrl,
  githubUrl,
}: {
  siteName: string;
  linkedinUrl?: string;
  githubUrl?: string;
}) {
  return (
    <footer className="border-t border-border mt-32">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg text-ink">{siteName}</p>
            <p className="mt-1 font-mono text-xs text-muted">
              Built one day at a time.
            </p>
          </div>
          <div className="flex items-center gap-6 font-mono text-xs uppercase tracking-widest text-muted">
            {githubUrl && (
              <a href={githubUrl} target="_blank" rel="noreferrer" className="link-underline hover:text-green">
                GitHub
              </a>
            )}
            {linkedinUrl && (
              <a href={linkedinUrl} target="_blank" rel="noreferrer" className="link-underline hover:text-green">
                LinkedIn
              </a>
            )}
            <Link href="/admin/login" className="link-underline hover:text-green">
              Admin
            </Link>
          </div>
        </div>
        <p className="mt-10 font-mono text-[11px] text-muted/70">
          © {new Date().getFullYear()} {siteName}. All entries reserved.
        </p>
      </div>
    </footer>
  );
}
