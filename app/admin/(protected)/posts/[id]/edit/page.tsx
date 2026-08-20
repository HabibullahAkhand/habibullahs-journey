import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PostForm from "@/components/admin/PostForm";

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const [{ data: post }, { data: categories }] = await Promise.all([
    supabase.from("posts").select("*, post_tags(tags(*))").eq("id", params.id).single(),
    supabase.from("categories").select("*").order("name"),
  ]);

  if (!post) notFound();

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Edit Post</h1>
      <p className="mt-1 text-sm text-muted">Day {post.day_number} — {post.title}</p>
      <div className="mt-8">
        <PostForm post={post as any} categories={categories || []} />
      </div>
    </div>
  );
}
