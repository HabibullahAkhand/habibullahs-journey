import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BlogList from "@/components/BlogList";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description: "All published journal entries.",
};

export const revalidate = 0;

export default async function BlogPage() {
  const supabase = createClient();
  const settings = await getSettings();
  const { data: categories } = await supabase.from("categories").select("*").order("name");

  return (
    <>
      <SiteHeader siteName={settings.site_name} />
      <section className="mx-auto max-w-5xl px-6 py-20">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-green">Journal</p>
        <h1 className="mt-4 font-display text-4xl text-ink sm:text-5xl">All Entries</h1>
        <p className="mt-3 max-w-xl text-muted">
          Every published day of the journey, searchable and filterable.
        </p>

        <div className="mt-14">
          <BlogList categories={categories || []} />
        </div>
      </section>
      <SiteFooter
        siteName={settings.site_name}
        linkedinUrl={settings.linkedin_url}
        githubUrl={settings.github_url}
      />
    </>
  );
}
