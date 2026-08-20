import { createClient } from "@/lib/supabase/server";
import PostForm from "@/components/admin/PostForm";

export default async function NewPostPage() {
  const supabase = createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("name");

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">New Post</h1>
      <p className="mt-1 text-sm text-muted">Write today&apos;s entry.</p>
      <div className="mt-8">
        <PostForm categories={categories || []} />
      </div>
    </div>
  );
}
