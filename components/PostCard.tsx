import Link from "next/link";
import Image from "next/image";
import { formatDate, formatDayNumber, type Post } from "@/lib/utils";

export default function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-card transition-all hover:border-green/50 hover:shadow-glow"
    >
      {post.cover_image ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border">
          <Image
            src={post.cover_image}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/9] w-full items-center justify-center border-b border-border bg-bg-secondary">
          <span className="font-mono text-3xl text-green/30">
            DAY_{formatDayNumber(post.day_number)}
          </span>
        </div>
      )}
      <div className="p-6">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-green">
          <span>Day {formatDayNumber(post.day_number)}</span>
          {post.categories?.name && (
            <>
              <span className="text-border">/</span>
              <span className="text-muted">{post.categories.name}</span>
            </>
          )}
        </div>
        <h3 className="mt-3 font-display text-xl leading-snug text-ink group-hover:text-green transition-colors">
          {post.title}
        </h3>
        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-sm text-muted">{post.excerpt}</p>
        )}
        <div className="mt-4 flex items-center gap-3 font-mono text-[11px] text-muted/70">
          <span>{formatDate(post.published_at || post.created_at)}</span>
          <span className="text-border">·</span>
          <span>{post.reading_time} min read</span>
        </div>
      </div>
    </Link>
  );
}
