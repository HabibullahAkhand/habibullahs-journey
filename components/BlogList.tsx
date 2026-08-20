"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import PostCard from "@/components/PostCard";
import type { Category, Post } from "@/lib/utils";

const PAGE_SIZE = 6;

export default function BlogList({ categories }: { categories: Category[] }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(
    async (reset: boolean) => {
      setLoading(true);
      const supabase = createClient();
      const currentPage = reset ? 0 : page;

      let query = supabase
        .from("posts")
        .select("*, categories(*)")
        .eq("status", "published")
        .order("day_number", { ascending: false })
        .range(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE - 1);

      if (categoryId !== "all") {
        query = query.eq("category_id", categoryId);
      }

      if (search.trim()) {
        const term = search.trim();
        query = query.or(
          `title.ilike.%${term}%,excerpt.ilike.%${term}%,content_html.ilike.%${term}%`
        );
      }

      const { data } = await query;
      const results = (data as Post[]) || [];

      setHasMore(results.length === PAGE_SIZE);
      setPosts((prev) => (reset ? results : [...prev, ...results]));
      setPage(currentPage + 1);
      setLoading(false);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categoryId, search]
  );

  useEffect(() => {
    fetchPosts(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId, search]);

  return (
    <div>
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="text"
          placeholder="Search entries…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-full border border-border bg-card px-5 py-2.5 text-sm text-ink placeholder:text-muted/60 outline-none focus:border-green sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryId("all")}
            className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-widest transition-all ${
              categoryId === "all"
                ? "border-green text-green"
                : "border-border text-muted hover:border-green/50"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategoryId(c.id)}
              className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-widest transition-all ${
                categoryId === c.id
                  ? "border-green text-green"
                  : "border-border text-muted hover:border-green/50"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {posts.length === 0 && !loading ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="font-mono text-sm text-muted">No entries match your search.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-12 text-center">
          <button
            onClick={() => fetchPosts(false)}
            disabled={loading}
            className="rounded-full border border-border px-7 py-3 font-mono text-xs uppercase tracking-widest text-muted transition-all hover:border-green hover:text-green disabled:opacity-50"
          >
            {loading ? "Loading…" : "Load More"}
          </button>
        </div>
      )}
    </div>
  );
}
