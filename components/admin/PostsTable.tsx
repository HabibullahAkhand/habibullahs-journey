"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatDate, formatDayNumber, type Post } from "@/lib/utils";

type SortKey = "newest" | "oldest" | "day";
type StatusFilter = "all" | "published" | "draft";

export default function PostsTable() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("day");
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    let query = supabase.from("posts").select("*, categories(*)");

    if (status !== "all") query = query.eq("status", status);
    if (search.trim()) query = query.ilike("title", `%${search.trim()}%`);

    if (sort === "newest") query = query.order("created_at", { ascending: false });
    else if (sort === "oldest") query = query.order("created_at", { ascending: true });
    else query = query.order("day_number", { ascending: false });

    const { data } = await query;
    setPosts((data as Post[]) || []);
    setLoading(false);
  }, [search, status, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const togglePublish = async (post: Post) => {
    const supabase = createClient();
    const newStatus = post.status === "published" ? "draft" : "published";
    await supabase
      .from("posts")
      .update({
        status: newStatus,
        published_at: newStatus === "published" ? new Date().toISOString() : post.published_at,
      })
      .eq("id", post.id);
    load();
  };

  const deletePost = async (id: string) => {
    const supabase = createClient();
    await supabase.from("posts").delete().eq("id", id);
    setConfirmDeleteId(null);
    load();
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder="Search by title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-ink outline-none focus:border-green"
        />
        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className="rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs text-muted outline-none focus:border-green"
          >
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs text-muted outline-none focus:border-green"
          >
            <option value="day">Day Number</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-card">
            <tr>
              {["Day", "Title", "Category", "Status", "Date", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 font-mono text-[11px] uppercase tracking-widest text-muted">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  Loading…
                </td>
              </tr>
            ) : posts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted">
                  No posts found.
                </td>
              </tr>
            ) : (
              posts.map((post) => (
                <tr key={post.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-mono text-green">{formatDayNumber(post.day_number)}</td>
                  <td className="px-4 py-3 text-ink">{post.title}</td>
                  <td className="px-4 py-3 text-muted">{post.categories?.name || "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest ${
                        post.status === "published"
                          ? "bg-green/10 text-green"
                          : "bg-border/40 text-muted"
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">{formatDate(post.published_at || post.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
                      <Link href={`/admin/posts/${post.id}/edit`} className="text-green hover:underline">
                        Edit
                      </Link>
                      {post.status === "published" && (
                        <a
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-muted hover:text-ink"
                        >
                          View
                        </a>
                      )}
                      <button onClick={() => togglePublish(post)} className="text-muted hover:text-ink">
                        {post.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(post.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6">
            <p className="font-display text-lg text-ink">
              Are you sure you want to permanently delete this post?
            </p>
            <p className="mt-2 text-sm text-muted">This action cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-full border border-border px-5 py-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                onClick={() => deletePost(confirmDeleteId)}
                className="rounded-full bg-red-500 px-5 py-2 font-mono text-xs uppercase tracking-widest text-white hover:bg-red-400"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
