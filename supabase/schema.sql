-- =========================================================
-- Habibullah's Journey — Database Schema + Row Level Security
-- Run this once in Supabase SQL Editor (Project > SQL Editor > New Query)
-- =========================================================

-- ---------- EXTENSIONS ----------
create extension if not exists "uuid-ossp";

-- ---------- ADMIN EMAIL ----------
-- Change this if your admin email ever changes. It is used inside the
-- helper function below, which every write policy relies on.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'habibullahakhand480@gmail.com';
$$;

-- ---------- TABLES ----------

create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique
);

create table if not exists public.posts (
  id uuid primary key default uuid_generate_v4(),
  day_number int not null,
  title text not null,
  slug text not null unique,
  excerpt text,
  content jsonb not null default '{}'::jsonb, -- Tiptap JSON
  content_html text not null default '',      -- rendered HTML for public pages
  cover_image text,
  category_id uuid references public.categories(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  reading_time int not null default 1,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  seo_title text,
  seo_description text
);

create table if not exists public.post_tags (
  post_id uuid references public.posts(id) on delete cascade,
  tag_id uuid references public.tags(id) on delete cascade,
  primary key (post_id, tag_id)
);

create table if not exists public.settings (
  key text primary key,
  value text
);

-- ---------- INDEXES ----------
create index if not exists idx_posts_status on public.posts(status);
create index if not exists idx_posts_day on public.posts(day_number);
create index if not exists idx_posts_slug on public.posts(slug);
create index if not exists idx_posts_category on public.posts(category_id);

-- ---------- updated_at TRIGGER ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

-- ---------- ROW LEVEL SECURITY ----------
alter table public.posts enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.post_tags enable row level security;
alter table public.settings enable row level security;

-- POSTS: public can read only published posts
drop policy if exists "public read published posts" on public.posts;
create policy "public read published posts"
on public.posts for select
to anon, authenticated
using (status = 'published');

-- POSTS: admin can read everything (drafts included)
drop policy if exists "admin read all posts" on public.posts;
create policy "admin read all posts"
on public.posts for select
to authenticated
using (public.is_admin());

-- POSTS: only admin can write
drop policy if exists "admin insert posts" on public.posts;
create policy "admin insert posts"
on public.posts for insert
to authenticated
with check (public.is_admin());

drop policy if exists "admin update posts" on public.posts;
create policy "admin update posts"
on public.posts for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin delete posts" on public.posts;
create policy "admin delete posts"
on public.posts for delete
to authenticated
using (public.is_admin());

-- CATEGORIES: public can read all, only admin can write
drop policy if exists "public read categories" on public.categories;
create policy "public read categories"
on public.categories for select
to anon, authenticated
using (true);

drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories"
on public.categories for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- TAGS: public can read all, only admin can write
drop policy if exists "public read tags" on public.tags;
create policy "public read tags"
on public.tags for select
to anon, authenticated
using (true);

drop policy if exists "admin write tags" on public.tags;
create policy "admin write tags"
on public.tags for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- POST_TAGS: public can read, only admin can write
drop policy if exists "public read post_tags" on public.post_tags;
create policy "public read post_tags"
on public.post_tags for select
to anon, authenticated
using (true);

drop policy if exists "admin write post_tags" on public.post_tags;
create policy "admin write post_tags"
on public.post_tags for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- SETTINGS: public can read, only admin can write
drop policy if exists "public read settings" on public.settings;
create policy "public read settings"
on public.settings for select
to anon, authenticated
using (true);

drop policy if exists "admin write settings" on public.settings;
create policy "admin write settings"
on public.settings for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------- STORAGE (images) ----------
-- Create a public bucket called "blog-images" from the Supabase dashboard
-- (Storage > New bucket > name: blog-images > Public bucket: ON)
-- then run the policies below.

insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do nothing;

drop policy if exists "public read blog images" on storage.objects;
create policy "public read blog images"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'blog-images');

drop policy if exists "admin upload blog images" on storage.objects;
create policy "admin upload blog images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'blog-images' and public.is_admin());

drop policy if exists "admin update blog images" on storage.objects;
create policy "admin update blog images"
on storage.objects for update
to authenticated
using (bucket_id = 'blog-images' and public.is_admin());

drop policy if exists "admin delete blog images" on storage.objects;
create policy "admin delete blog images"
on storage.objects for delete
to authenticated
using (bucket_id = 'blog-images' and public.is_admin());

-- ---------- SEED: default category ----------
insert into public.categories (name, slug)
values ('Daily Journey', 'daily-journey')
on conflict (slug) do nothing;

-- ---------- SEED: default settings ----------
insert into public.settings (key, value) values
  ('site_name', 'Habibullah''s Journey'),
  ('tagline', 'One Day at a Time'),
  ('about_text', 'A daily journal of learning, struggle and growth — Day 01 onward, until the goal is reached.'),
  ('journey_start_date', '2026-08-21'),
  ('linkedin_url', 'https://www.linkedin.com/in/md-habibullah-8b5838280'),
  ('github_url', 'https://github.com/HabibullahAkhand'),
  ('contact_email', '')
on conflict (key) do nothing;
