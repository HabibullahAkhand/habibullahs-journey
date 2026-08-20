import { createClient } from "@/lib/supabase/server";
import CategoriesManager from "@/components/admin/CategoriesManager";

export default async function CategoriesPage() {
  const supabase = createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("name");

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Categories</h1>
      <p className="mt-1 text-sm text-muted">Create, rename, and delete categories.</p>
      <div className="mt-8">
        <CategoriesManager initial={categories || []} />
      </div>
    </div>
  );
}
