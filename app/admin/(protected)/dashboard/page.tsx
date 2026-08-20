import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDate, formatDayNumber } from "@/lib/utils";

export default async function DashboardPage() {
  const supabase = createClient();

  const [{ count: total }, { count: published }, { count: draft }, { count: categories }, { data: latest }] =
    await Promise.all([
      supabase.from("posts").select("*", { count: "exact", head: true }),
      supabase.from("posts").select("*", { count: "exact", head: true }).eq("status", "published"),
      supabase.from("posts").select("*", { count: "exact", head: true }).eq("status", "draft"),
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase
        .from("posts")
        .select("*")
        .eq("status", "published")
        .order("day_number", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const stats = [
    { label: "Total Posts", value: total ?? 0 },
    { label: "Published", value: published ?? 0 },
    { label: "Drafts", value: draft ?? 0 },
    { label: "Categories", value: categories ?? 0 },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Dashboard</h1>
      <p className="mt-1 text-sm text-muted">An overview of your journal.</p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-card p-6">
            <p className="font-mono text-[11px] uppercase tracking-widest text-muted">{s.label}</p>
            <p className="mt-2 font-display text-4xl text-green">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">Current Journey Day</p>
          <p className="mt-2 font-display text-5xl text-ink">
            {latest ? formatDayNumber(latest.day_number) : "—"}
          </p>
          {latest && <p className="mt-2 text-sm text-muted">{latest.title}</p>}
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted">Latest Post</p>
          {latest ? (
            <>
              <p className="mt-2 font-display text-xl text-ink">{latest.title}</p>
              <p className="mt-1 text-sm text-muted">
                Published {formatDate(latest.published_at || latest.created_at)}
              </p>
              <Link
                href={`/admin/posts/${latest.id}/edit`}
                className="link-underline mt-3 inline-block font-mono text-xs uppercase tracking-widest text-green"
              >
                Edit →
              </Link>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted">No posts published yet.</p>
          )}
        </div>
      </div>

      <div className="mt-10">
        <Link
          href="/admin/posts/new"
          className="inline-block rounded-full bg-green px-6 py-3 font-mono text-xs uppercase tracking-widest text-bg hover:bg-green-bright"
        >
          + New Post
        </Link>
      </div>
    </div>
  );
}
