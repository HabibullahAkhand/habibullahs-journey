import { createClient } from "@/lib/supabase/server";

export type SiteSettings = {
  site_name: string;
  tagline: string;
  about_text: string;
  journey_start_date: string;
  linkedin_url: string;
  github_url: string;
  contact_email: string;
};

const DEFAULTS: SiteSettings = {
  site_name: "Habibullah's Journey",
  tagline: "One Day at a Time",
  about_text:
    "A daily journal of learning, struggle and growth — Day 01 onward, until the goal is reached.",
  journey_start_date: "2026-08-21",
  linkedin_url: "https://www.linkedin.com/in/md-habibullah-8b5838280",
  github_url: "https://github.com/HabibullahAkhand",
  contact_email: "",
};

export async function getSettings(): Promise<SiteSettings> {
  const supabase = createClient();
  const { data } = await supabase.from("settings").select("key, value");

  const map: Record<string, string> = {};
  (data || []).forEach((row) => {
    map[row.key] = row.value ?? "";
  });

  return {
    site_name: map.site_name || DEFAULTS.site_name,
    tagline: map.tagline || DEFAULTS.tagline,
    about_text: map.about_text || DEFAULTS.about_text,
    journey_start_date: map.journey_start_date || DEFAULTS.journey_start_date,
    linkedin_url: map.linkedin_url ?? DEFAULTS.linkedin_url,
    github_url: map.github_url ?? DEFAULTS.github_url,
    contact_email: map.contact_email ?? DEFAULTS.contact_email,
  };
}
