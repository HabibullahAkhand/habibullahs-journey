import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/settings";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ShareButtons from "@/components/ShareButtons";
import { formatDate, formatDayNumber, SITE_URL, type Post } from "@/lib/utils";

export const revalidate = 0;

async function getPost(slug: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from("posts")
    .select("*, categories(*), post_tags(tags(*))")
    .eq("slug", slug)
    .eq("status", "published")
    .single();
  return data as (Post & { post_tags: { tags: { id: string; name: string } }[] }) | null;
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return {};

  const title = post.seo_title || post.title;
  const description = post.seo_description || post.excerpt || "";
  const url = `${SITE_URL}/blog/${post.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.cover_image ? [post.cover_image] : undefined,
    },
  };
}

export default async function PostPage({ params }: { params: { slug: string } }) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const settings = await getSettings();
  const supabase = createClient();

  const [{ data: prevPost }, { data: nextPost }] = await Promise.all([
    supabase
      .from("posts")
      .select("slug, title, day_number")
      .eq("status", "published")
      .lt("day_number", post.day_number)
      .order("day_number", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("posts")
      .select("slug, title, day_number")
      .eq("status", "published")
      .gt("day_number", post.day_number)
      .order("day_number", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const url = `${SITE_URL}/blog/${post.slug}`;

  return (
    <>
      <SiteHeader siteName={settings.site_name} />

      <article className="mx-auto max-w-3xl px-6 py-16">
        <Link href="/journey" className="link-underline font-mono text-xs uppercase tracking-widest text-muted hover:text-green">
          ← Back to Journey
        </Link>

        <div className="mt-8 flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-green">
          <span>Day {formatDayNumber(post.day_number)}</span>
          {post.categories?.name && (
            <>
              <span className="text-border">/</span>
              <span className="text-muted">{post.categories.name}</span>
            </>
          )}
        </div>

        <h1 className="mt-4 font-display text-4xl leading-tight text-ink sm:text-5xl">
          {post.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-xs text-muted">
          <span>{formatDate(post.published_at || post.created_at)}</span>
          <span className="text-border">·</span>
          <span>{post.reading_time} min read</span>
        </div>

        {post.cover_image && (
          <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border">
            <Image src={post.cover_image} alt={post.title} fill className="object-cover" priority />
          </div>
        )}

        <div
          className="prose-journal mt-10"
          dangerouslySetInnerHTML={{ __html: post.content_html }}
        />

        {post.post_tags && post.post_tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {post.post_tags.map(({ tags }) => (
              <span
                key={tags.id}
                className="rounded-full border border-border px-3 py-1 font-mono text-[11px] text-muted"
              >
                #{tags.name}
              </span>
            ))}
          </div>
        )}

        <div className="mt-12 border-t border-border pt-8">
          <ShareButtons url={url} title={post.title} />
        </div>

        <div className="mt-12 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
          {prevPost ? (
            <Link
              href={`/blog/${prevPost.slug}`}
              className="rounded-xl border border-border p-4 transition-all hover:border-green/50"
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                ← Day {formatDayNumber(prevPost.day_number)}
              </p>
              <p className="mt-1 font-display text-ink">{prevPost.title}</p>
            </Link>
          ) : (
            <div />
          )}
          {nextPost ? (
            <Link
              href={`/blog/${nextPost.slug}`}
              className="rounded-xl border border-border p-4 text-right transition-all hover:border-green/50"
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
                Day {formatDayNumber(nextPost.day_number)} →
              </p>
              <p className="mt-1 font-display text-ink">{nextPost.title}</p>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </article>

      <SiteFooter
        siteName={settings.site_name}
        linkedinUrl={settings.linkedin_url}
        githubUrl={settings.github_url}
      />
    </>
  );
}
