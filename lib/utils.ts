import slugify from "slugify";
import readingTimeCalc from "reading-time";

export function makeSlug(title: string, dayNumber?: number | string) {
  const base = slugify(title, { lower: true, strict: true });
  if (dayNumber !== undefined && dayNumber !== null && dayNumber !== "") {
    const day = String(dayNumber).padStart(2, "0");
    return `day-${day}-${base}`;
  }
  return base;
}

export function calcReadingTime(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ");
  const stats = readingTimeCalc(text);
  return Math.max(1, Math.ceil(stats.minutes));
}

export function formatDate(date: string | Date | null | undefined) {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDayNumber(n: number) {
  return String(n).padStart(2, "0");
}

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Habibullah's Journey";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "habibullahakhand480@gmail.com";

export type Post = {
  id: string;
  day_number: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: any;
  content_html: string;
  cover_image: string | null;
  category_id: string | null;
  status: "draft" | "published";
  reading_time: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  seo_title: string | null;
  seo_description: string | null;
  categories?: Category | null;
  post_tags?: { tags: Tag }[];
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
};

export type Tag = {
  id: string;
  name: string;
};
