import Link from "next/link";
import PostsTable from "@/components/admin/PostsTable";

export default function AdminPostsPage() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl text-ink">Posts</h1>
          <p className="mt-1 text-sm text-muted">Manage every entry in the journal.</p>
        </div>
        <Link
          href="/admin/posts/new"
          className="rounded-full bg-green px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-bg hover:bg-green-bright"
        >
          + New Post
        </Link>
      </div>
      <div className="mt-8">
        <PostsTable />
      </div>
    </div>
  );
}
