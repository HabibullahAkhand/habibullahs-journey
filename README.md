# Habibullah's Journey

A personal daily-journey blogging platform. Built with Next.js 14, Supabase
(Postgres + Auth + Storage), and Tailwind CSS. Fully manageable from the
Admin Panel — no code editing required after deployment.

## Stack

- **Frontend:** Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Database:** Supabase Postgres, secured with Row Level Security
- **Auth:** Supabase Auth + Google OAuth (single authorized admin email)
- **Storage:** Supabase Storage (cover images + in-article images)
- **Editor:** Tiptap rich text editor
- **Deployment:** Vercel

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in your real Supabase values
npm run dev
```

## Full setup & deployment

See **DEPLOYMENT_GUIDE.md** — it walks through everything from creating the
Supabase project to going live on Vercel, written for a non-technical reader.

## Folder structure

```
app/                    Pages (public site + admin panel)
  admin/
    login/               Public login page
    (protected)/         Everything behind the admin auth guard
      dashboard/
      posts/
      categories/
      settings/
  blog/                  Public blog listing + individual post pages
  journey/                Journey timeline
  archive/                Year/month archive
components/              Shared UI components
  admin/                 Admin-only components (editor, forms, tables)
lib/
  supabase/               Supabase client helpers (browser/server/middleware)
  utils.ts                Slug generation, reading time, formatting, types
  settings.ts              Site settings loader
supabase/
  schema.sql               Full DB schema + Row Level Security policies
```

## Security model

- Every table has Row Level Security enabled.
- The public (anonymous) role can only `SELECT` published posts and public
  reference data (categories, tags, settings).
- Every `INSERT` / `UPDATE` / `DELETE` policy calls a `is_admin()` SQL
  function that checks the signed-in user's JWT email against
  `habibullahakhand480@gmail.com`. This is enforced by Postgres itself —
  it cannot be bypassed from the browser, dev tools, or a direct API call.
- `middleware.ts` additionally redirects any non-admin visitor away from
  `/admin/*` before a page ever renders, as a second layer of defense.
