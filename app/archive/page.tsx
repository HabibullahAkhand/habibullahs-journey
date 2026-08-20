import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { formatDayNumber, type Post } from "@/lib/utils";

export const metadata: Metadata = { title: "Archive" };
export const revalidate = 0;

function groupByYearMonth(posts: Post[]) {
  const groups: Record<string, Record<string, Post[]>> = {};
  for (const post of posts) {
    const d = new Date(post.published_at || post.created_at);
    const year = String(d.getFullYear());
    const month = d.toLocaleDateString("en-US", { month: "long" });
    groups[year] = groups[year] || {};
    groups[year][month] = groups[year][month] || [];
    groups[year][month].push(post);
  }
  return groups;
}

export default async function ArchivePage() {
  const supabase = createClient();
  const settings = await getSettings();
  const { data: posts } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  const list = (posts as Post[]) || [];
  const grouped = groupByYearMonth(list);
  const years = Object.keys(grouped).sort((a, b) => Number(b) - Number(a));

  return (
    <>
      <SiteHeader siteName={settings.site_name} />
      <section className="mx-auto max-w-3xl px-6 py-20">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-green">Index</p>
        <h1 className="mt-4 font-display text-4xl text-ink sm:text-5xl">Archive</h1>
        <p className="mt-3 max-w-xl text-muted">Every entry, grouped by year and month.</p>

        {years.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-dashed border-border p-12 text-center">
            <p className="font-mono text-sm text-muted">Nothing published yet.</p>
          </div>
        ) : (
          <div className="mt-16 space-y-14">
            {years.map((year) => (
              <div key={year}>
                <h2 className="font-display text-3xl text-green">{year}</h2>
                <div className="mt-6 space-y-8 border-l border-border pl-6">
                  {Object.keys(grouped[year]).map((month) => (
                    <div key={month}>
                      <h3 className="font-mono text-xs uppercase tracking-widest text-muted">{month}</h3>
                      <ul className="mt-3 space-y-2">
                        {grouped[year][month].map((post) => (
                          <li key={post.id}>
                            <Link
                              href={`/blog/${post.slug}`}
                              className="link-underline flex items-baseline gap-3 text-ink hover:text-green"
                            >
                              <span className="font-mono text-xs text-green">
                                {formatDayNumber(post.day_number)}
                              </span>
                              <span>{post.title}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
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
