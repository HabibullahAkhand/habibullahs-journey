"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { calcReadingTime, makeSlug, type Category, type Post, type Tag } from "@/lib/utils";

const RichTextEditor = dynamic(() => import("@/components/admin/RichTextEditor"), { ssr: false });

type Props = {
  post?: Post & { post_tags?: { tags: Tag }[] };
  categories: Category[];
};

export default function PostForm({ post, categories }: Props) {
  const router = useRouter();
  const isEdit = !!post;

  const [dayNumber, setDayNumber] = useState(post?.day_number?.toString() || "");
  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [categoryId, setCategoryId] = useState(post?.category_id || categories[0]?.id || "");
  const [tagsInput, setTagsInput] = useState(
    post?.post_tags?.map((pt) => pt.tags.name).join(", ") || ""
  );
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  const [coverImage, setCoverImage] = useState(post?.cover_image || "");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [content, setContent] = useState<any>(post?.content || {});
  const [contentHtml, setContentHtml] = useState(post?.content_html || "");
  const [seoTitle, setSeoTitle] = useState(post?.seo_title || "");
  const [seoDescription, setSeoDescription] = useState(post?.seo_description || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  useEffect(() => {
    if (!slugTouched) {
      setSlug(makeSlug(title, dayNumber));
    }
  }, [title, dayNumber, slugTouched]);

  const validate = (forPublish: boolean) => {
    if (!dayNumber) return "Day number is required.";
    if (!title.trim()) return "Title is required.";
    if (!slug.trim()) return "Slug is required.";
    if (forPublish) {
      if (!categoryId) return "Category is required to publish.";
      if (!excerpt.trim()) return "Excerpt is required to publish.";
      if (!contentHtml || contentHtml === "<p></p>") return "Content is required to publish.";
    }
    return "";
  };

  const buildPayload = (status: "draft" | "published") => ({
    day_number: Number(dayNumber),
    title: title.trim(),
    slug: slug.trim(),
    excerpt: excerpt.trim(),
    content,
    content_html: contentHtml,
    cover_image: coverImage || null,
    category_id: categoryId || null,
    status,
    reading_time: calcReadingTime(contentHtml),
    seo_title: seoTitle.trim() || title.trim(),
    seo_description: seoDescription.trim() || excerpt.trim(),
    ...(status === "published" && !post?.published_at
      ? { published_at: new Date().toISOString() }
      : {}),
  });

  const syncTags = async (postId: string) => {
    const supabase = createClient();
    const names = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    await supabase.from("post_tags").delete().eq("post_id", postId);
    if (names.length === 0) return;

    for (const name of names) {
      let { data: existing } = await supabase.from("tags").select("*").eq("name", name).maybeSingle();
      if (!existing) {
        const { data: created } = await supabase.from("tags").insert({ name }).select().single();
        existing = created;
      }
      if (existing) {
        await supabase.from("post_tags").insert({ post_id: postId, tag_id: existing.id });
      }
    }
  };

  const save = async (status: "draft" | "published", redirect = true) => {
    const validationError = validate(status === "published");
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setSaving(true);
    const supabase = createClient();
    const payload = buildPayload(status);

    if (isEdit && post) {
      const { error: err } = await supabase.from("posts").update(payload).eq("id", post.id);
      if (err) {
        setError(err.message.includes("duplicate") ? "That slug is already in use." : err.message);
        setSaving(false);
        return;
      }
      await syncTags(post.id);
      setSaving(false);
      if (redirect) router.push("/admin/posts");
    } else {
      const { data: created, error: err } = await supabase.from("posts").insert(payload).select().single();
      if (err) {
        setError(err.message.includes("duplicate") ? "That slug is already in use." : err.message);
        setSaving(false);
        return;
      }
      if (created) await syncTags(created.id);
      setSaving(false);
      if (redirect) router.push("/admin/posts");
    }
  };

  const deletePost = async () => {
    if (!post) return;
    if (!confirm("Are you sure you want to permanently delete this post?")) return;
    const supabase = createClient();
    await supabase.from("posts").delete().eq("id", post.id);
    router.push("/admin/posts");
  };

  // Autosave (edit mode only) — debounced silent draft-state save of content fields
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstRun = useRef(true);
  useEffect(() => {
    if (!isEdit || !post) return;
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    setAutosaveStatus("saving");
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(async () => {
      const supabase = createClient();
      await supabase
        .from("posts")
        .update({
          title: title.trim() || post.title,
          excerpt: excerpt.trim(),
          content,
          content_html: contentHtml,
          cover_image: coverImage || null,
          reading_time: calcReadingTime(contentHtml),
        })
        .eq("id", post.id);
      setAutosaveStatus("saved");
    }, 2500);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, excerpt, contentHtml, coverImage]);

  const uploadCover = async (file: File) => {
    setUploadingCover(true);
    const supabase = createClient();
    const ext = file.name.split(".").pop();
    const path = `covers/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error: err } = await supabase.storage.from("blog-images").upload(path, file);
    if (err) {
      alert("Cover upload failed: " + err.message);
      setUploadingCover(false);
      return;
    }
    const { data } = supabase.storage.from("blog-images").getPublicUrl(path);
    setCoverImage(data.publicUrl);
    setUploadingCover(false);
  };

  return (
    <div className="max-w-3xl">
      {error && (
        <div className="mb-6 rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Day Number *">
          <input
            type="number"
            min={0}
            value={dayNumber}
            onChange={(e) => setDayNumber(e.target.value)}
            className="input"
            placeholder="1"
          />
        </Field>
        <Field label="Category">
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input">
            <option value="">— none —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Title *" className="mt-6">
        <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="I Restarted" />
      </Field>

      <Field label="Slug *" className="mt-6">
        <input
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setSlugTouched(true);
          }}
          className="input font-mono text-sm"
        />
        <p className="mt-1 font-mono text-[11px] text-muted">/blog/{slug || "…"}</p>
      </Field>

      <Field label="Tags (comma separated)" className="mt-6">
        <input
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
          className="input"
          placeholder="Oracle APEX, SQL, Discipline"
        />
      </Field>

      <Field label="Excerpt" className="mt-6">
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          className="input min-h-[80px]"
          placeholder="A short teaser shown on cards and search engines."
        />
      </Field>

      <Field label="Cover Image" className="mt-6">
        <div className="flex items-center gap-4">
          {coverImage && (
            <div className="relative h-16 w-28 overflow-hidden rounded-lg border border-border">
              <Image src={coverImage} alt="cover" fill className="object-cover" />
            </div>
          )}
          <label className="cursor-pointer rounded-full border border-border px-4 py-2 font-mono text-xs uppercase tracking-widest text-muted hover:border-green hover:text-green">
            {uploadingCover ? "Uploading…" : coverImage ? "Replace Image" : "Upload Cover Image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) uploadCover(file);
              }}
            />
          </label>
          {coverImage && (
            <button
              type="button"
              onClick={() => setCoverImage("")}
              className="font-mono text-xs text-muted hover:text-red-400"
            >
              Remove
            </button>
          )}
        </div>
      </Field>

      <Field label="Content" className="mt-6">
        <RichTextEditor
          content={content}
          onChange={(json, html) => {
            setContent(json);
            setContentHtml(html);
          }}
        />
      </Field>

      <div className="mt-10 border-t border-border pt-6">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">SEO</p>
        <Field label="SEO Title" className="mt-4">
          <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="input" placeholder={title} />
        </Field>
        <Field label="SEO Description" className="mt-4">
          <textarea
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            className="input min-h-[60px]"
            placeholder={excerpt}
          />
        </Field>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-border pt-6">
        <button
          onClick={() => save("draft")}
          disabled={saving}
          className="rounded-full border border-border px-6 py-2.5 font-mono text-xs uppercase tracking-widest text-muted hover:border-green hover:text-green disabled:opacity-60"
        >
          {isEdit ? "Update Draft" : "Save Draft"}
        </button>
        <button
          onClick={() => save("published")}
          disabled={saving}
          className="rounded-full bg-green px-6 py-2.5 font-mono text-xs uppercase tracking-widest text-bg hover:bg-green-bright disabled:opacity-60"
        >
          {isEdit ? "Update & Publish" : "Publish"}
        </button>
        {isEdit && (
          <button
            onClick={deletePost}
            className="rounded-full px-6 py-2.5 font-mono text-xs uppercase tracking-widest text-red-400 hover:text-red-300"
          >
            Delete
          </button>
        )}
        <button
          onClick={() => router.push("/admin/posts")}
          className="rounded-full px-6 py-2.5 font-mono text-xs uppercase tracking-widest text-muted hover:text-ink"
        >
          Cancel
        </button>
        {isEdit && autosaveStatus !== "idle" && (
          <span className="font-mono text-[11px] text-muted/70">
            {autosaveStatus === "saving" ? "Saving…" : "Saved"}
          </span>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-2 block font-mono text-[11px] uppercase tracking-widest text-muted">{label}</label>
      {children}
    </div>
  );
}
