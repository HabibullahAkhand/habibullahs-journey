import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { formatDate, formatDayNumber, type Post } from "@/lib/utils";

export const metadata: Metadata = { title: "Journey" };
export const revalidate = 0;

export default async function JourneyPage() {
  const supabase = createClient();
  const settings = await getSettings();
  const { data: posts } = await supabase
    .from("posts")
    .select("*, categories(*)")
    .eq("status", "published")
    .order("day_number", { ascending: true });

  const list = (posts as Post[]) || [];

  return (
    <>
      <SiteHeader siteName={settings.site_name} />
      <section className="mx-auto max-w-3xl px-6 py-20">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-green">The Path</p>
        <h1 className="mt-4 font-display text-4xl text-ink sm:text-5xl">The Journey</h1>
        <p className="mt-3 max-w-xl text-muted">
          Every milestone, in order — from Day 01 to today. This page grows automatically as
          new entries are published.
        </p>

        {list.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="font-mono text-sm text-muted">The journey hasn&apos;t started yet.</p>
          </div>
        ) : (
          <ol className="relative mt-16 border-l border-border pl-8">
            {list.map((post, i) => (
              <li key={post.id} className="relative pb-14 last:pb-0">
                <span className="absolute -left-[calc(2rem+5px)] top-1 h-[10px] w-[10px] rounded-full bg-green glow-dot" />
                <Link href={`/blog/${post.slug}`} className="group block">
                  <p className="font-mono text-xs uppercase tracking-widest text-green">
                    Day {formatDayNumber(post.day_number)}
                  </p>
                  <h2 className="mt-2 font-display text-2xl text-ink group-hover:text-green transition-colors">
                    {post.title}
                  </h2>
                  {post.excerpt && <p className="mt-2 text-sm text-muted">{post.excerpt}</p>}
                  <p className="mt-3 font-mono text-[11px] text-muted/70">
                    {formatDate(post.published_at || post.created_at)}
                    {post.categories?.name ? ` · ${post.categories.name}` : ""}
                  </p>
                </Link>
              </li>
            ))}
            <li className="relative">
              <span className="absolute -left-[calc(2rem+6px)] top-1 h-3 w-3 rounded-full border-2 border-green bg-bg" />
              <p className="font-mono text-xs uppercase tracking-widest text-muted">
                Next stop — the goal.
              </p>
            </li>
          </ol>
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
