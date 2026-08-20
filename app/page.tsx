import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PostCard from "@/components/PostCard";
import { formatDayNumber, type Post } from "@/lib/utils";

export const revalidate = 0;

export default async function HomePage() {
  const supabase = createClient();
  const settings = await getSettings();

  const { data: posts } = await supabase
    .from("posts")
    .select("*, categories(*)")
    .eq("status", "published")
    .order("day_number", { ascending: false })
    .limit(3);

  const latestDay = posts && posts.length > 0 ? posts[0].day_number : 0;

  return (
    <>
      <SiteHeader siteName={settings.site_name} />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-green/10 blur-[120px]"
          aria-hidden
        />
        <div className="relative mx-auto max-w-4xl px-6 py-28 text-center sm:py-36">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-green">
            {settings.site_name}
          </p>
          <h1 className="mt-6 font-display text-5xl italic leading-[1.05] text-ink text-glow sm:text-7xl">
            {settings.tagline}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-balance text-base text-muted sm:text-lg">
            {settings.about_text}
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/journey"
              className="rounded-full bg-green px-7 py-3 font-mono text-xs uppercase tracking-widest text-bg transition-all hover:bg-green-bright hover:shadow-glow"
            >
              Read My Journey
            </Link>
            <Link
              href="/blog"
              className="rounded-full border border-border px-7 py-3 font-mono text-xs uppercase tracking-widest text-muted transition-all hover:border-green hover:text-green"
            >
              Browse Posts
            </Link>
          </div>
        </div>
      </section>

      {/* CURRENT JOURNEY DAY */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted">Current Journey</p>
        <p className="mt-4 font-display text-8xl text-green text-glow sm:text-9xl">
          {formatDayNumber(latestDay)}
        </p>
        <p className="mt-2 font-mono text-sm text-muted">
          {latestDay > 0 ? `Day ${formatDayNumber(latestDay)}, and counting.` : "The journal begins soon."}
        </p>
      </section>

      {/* LATEST POSTS */}
      <section className="mx-auto max-w-5xl px-6 pb-32">
        <div className="mb-10 flex items-baseline justify-between border-b border-border pb-4">
          <h2 className="font-display text-2xl text-ink">Latest Journal</h2>
          <Link href="/blog" className="link-underline font-mono text-xs uppercase tracking-widest text-green">
            View all →
          </Link>
        </div>
        {posts && posts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(posts as Post[]).map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="font-mono text-sm text-muted">
              No entries published yet. Day 01 is coming soon.
            </p>
          </div>
        )}
      </section>

      <SiteFooter
        siteName={settings.site_name}
        linkedinUrl={settings.linkedin_url}
        githubUrl={settings.github_url}
      />
    </>
  );
}
