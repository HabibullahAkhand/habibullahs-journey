# Deployment Guide — Habibullah's Journey

This guide assumes you have **zero coding experience**. Follow it top to
bottom, in order. You already have GitHub and Vercel accounts, so those
steps are shortened.

Total time: about 45–60 minutes, one time only. After this, publishing a
post takes 2 minutes from the Admin Panel.

---

## Part 1 — Push the project to GitHub

1. Unzip the project folder you downloaded from this chat.
2. Go to https://github.com/new and create a new **private** repository
   (e.g. `habibullahs-journey`). Don't add a README, .gitignore, or license
   — leave those unchecked, since the project already has them.
3. On your computer, open a terminal inside the unzipped folder and run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/habibullahs-journey.git
   git push -u origin main
   ```
   (Replace `YOUR_USERNAME` with your GitHub username.)

---

## Part 2 — Create the Supabase project

1. Go to https://supabase.com and sign in (or create a free account).
2. Click **New Project**.
   - **Name:** habibullahs-journey
   - **Database password:** generate a strong one and save it somewhere safe
   - **Region:** choose one close to your visitors (e.g. Singapore for
     Bangladesh)
3. Wait ~2 minutes for the project to finish provisioning.

### 2.1 Run the database schema

1. In the Supabase dashboard, open **SQL Editor** (left sidebar) → **New query**.
2. Open `supabase/schema.sql` from the project folder, copy its entire
   content, paste it into the SQL editor, and click **Run**.
3. You should see "Success. No rows returned." This creates all tables,
   security policies, the default "Daily Journey" category, and default
   settings.

### 2.2 Create the image storage bucket

The schema file already creates a bucket called `blog-images` and its
policies automatically. Confirm it worked:

1. Go to **Storage** in the sidebar.
2. You should see a bucket named `blog-images` marked **Public**.
   If it's missing, create it manually: **New bucket** → name
   `blog-images` → toggle **Public bucket** ON → Create, then re-run just
   the storage policy section near the bottom of `schema.sql`.

### 2.3 Get your API keys

1. Go to **Project Settings** (gear icon) → **API**.
2. Copy the **Project URL** and the **anon public** key. You'll need these
   in Part 4.

---

## Part 3 — Configure Google OAuth (Continue with Google)

You need a Google Cloud OAuth client so Supabase can verify Google logins.

### 3.1 Google Cloud Console

1. Go to https://console.cloud.google.com and create a new project (any
   name, e.g. "Habibullahs Journey").
2. In the search bar, go to **APIs & Services → OAuth consent screen**.
   - User type: **External**
   - App name: Habibullah's Journey
   - User support email: your email
   - Developer contact: your email
   - Save and continue through the remaining steps (scopes and test users
     can be left as default — you can publish the app later).
3. Go to **APIs & Services → Credentials → Create Credentials → OAuth
   client ID**.
   - Application type: **Web application**
   - Name: Habibullahs Journey Web
   - **Authorized JavaScript origins**, add:
     - `http://localhost:3000` (for local testing)
     - `https://YOUR-PROJECT-REF.supabase.co` (from Part 2.3)
     - Your future Vercel URL, e.g. `https://habibullahs-journey.vercel.app`
       (you can add this after Part 5, then come back and add it here)
   - **Authorized redirect URIs**, add exactly:
     - `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
4. Click **Create**. Copy the **Client ID** and **Client Secret** shown.

### 3.2 Enable Google provider in Supabase

1. In Supabase, go to **Authentication → Providers → Google**.
2. Toggle it **ON**.
3. Paste the **Client ID** and **Client Secret** from step 3.1.
4. Save.

### 3.3 Set the Site URL and Redirect URLs in Supabase

1. Go to **Authentication → URL Configuration**.
2. **Site URL:** set to your future production URL, e.g.
   `https://habibullahs-journey.vercel.app` (update this after Part 5 if
   you don't have it yet).
3. **Redirect URLs:** add:
   - `http://localhost:3000/auth/callback`
   - `https://habibullahs-journey.vercel.app/auth/callback`

---

## Part 4 — Environment variables

In the project folder, copy `.env.example` to `.env.local` for local
testing, and fill in the real values:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
NEXT_PUBLIC_ADMIN_EMAIL=habibullahakhand480@gmail.com
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=Habibullah's Journey
NEXT_PUBLIC_GA_ID=
```

`NEXT_PUBLIC_GA_ID` is your Google Analytics 4 Measurement ID (looks like
`G-XXXXXXX`). Get one free at https://analytics.google.com → Admin →
Create Property → Data Streams → Web. Leave it blank to disable analytics.

**Never commit `.env.local` to GitHub** — it's already excluded via
`.gitignore`.

---

## Part 5 — Deploy to Vercel

1. Go to https://vercel.com/new and import your `habibullahs-journey`
   GitHub repository.
2. Framework preset: Vercel will auto-detect **Next.js** — leave it.
3. Expand **Environment Variables** and add the same 6 variables from
   Part 4, but set:
   - `NEXT_PUBLIC_SITE_URL` → your real Vercel URL (you'll know it after
     the first deploy, e.g. `https://habibullahs-journey.vercel.app`;
     redeploy once you know it, or set it now and it'll match by default)
4. Click **Deploy**. Wait ~2 minutes.
5. Once deployed, copy your live URL.

### 5.1 Close the loop

Now go back and:
- Add the live Vercel URL to **Google Cloud Console → Authorized JavaScript
  origins**.
- Add `https://your-app.vercel.app/auth/callback` to **Supabase →
  Authentication → URL Configuration → Redirect URLs**.
- Update `NEXT_PUBLIC_SITE_URL` in Vercel's Environment Variables to the
  real live URL, then **Redeploy** (Vercel dashboard → Deployments →
  ⋯ → Redeploy).

---

## Part 6 — Test everything

Go through this checklist on your live URL:

**Authentication**
- [ ] Visit `/admin` → redirected to `/admin/login`
- [ ] Click "Continue with Google", sign in with
      `habibullahakhand480@gmail.com` → lands on `/admin/dashboard`
- [ ] Sign out, sign in with a *different* Google account → see
      "Access denied" message
- [ ] Logout button works

**Admin**
- [ ] Create a new post (Day 01), save as Draft → confirm it does **not**
      appear on the public site
- [ ] Edit the draft, click "Update & Publish" → confirm it now appears on
      `/`, `/blog`, and `/journey`
- [ ] Upload a cover image and an in-article image → both display correctly
- [ ] Unpublish the post → confirm it disappears from the public site
- [ ] Delete a test post → confirm the confirmation dialog appears first
- [ ] Create/rename/delete a category

**Public**
- [ ] Homepage shows the current day and latest posts
- [ ] `/blog` search and category filter work
- [ ] Individual post page shows Previous/Next navigation and share buttons
- [ ] `/journey` and `/archive` update automatically with new posts
- [ ] `/sitemap.xml` and `/robots.txt` load and only list published posts

---

## Part 7 — Backing up your data

Your blog posts live in Supabase's Postgres database. To back them up:

- **Manual export:** Supabase Dashboard → Database → Backups (paid plans
  get automatic daily backups; free plan can export via
  **SQL Editor** → run `select * from posts;` → Export as CSV, or use the
  **Database → Backups → Download** option if available on your plan).
- **Full SQL dump (recommended monthly):** install the Supabase CLI, then
  run `supabase db dump -f backup.sql --project-ref YOUR-PROJECT-REF`.
- **Images:** Storage → `blog-images` bucket can be downloaded folder-by-
  folder from the dashboard, or synced with `rclone`/`aws s3 sync` (Supabase
  Storage is S3-compatible).

Keeping a monthly SQL dump on your own computer or a cloud drive means you
never lose your journal even if something happens to the project.

---

## Part 8 — Custom domain (optional, later)

Once you're happy with the free Vercel URL:

1. Buy a domain (e.g. `habibullah.dev`) from any registrar.
2. In Vercel: Project → Settings → Domains → add your domain → follow the
   DNS instructions shown (usually one CNAME or A record).
3. Update `NEXT_PUBLIC_SITE_URL` in Vercel env vars to the new domain and
   redeploy.
4. Add the new domain to Google Cloud Console's Authorized JavaScript
   origins and to Supabase's Redirect URLs (as in Part 5.1).

---

## Your daily workflow from now on

1. Go to `https://your-site.com/admin`
2. Continue with Google
3. Click **+ New Post**
4. Fill in Day Number, Title, upload a cover image, write the entry
5. Click **Publish**

That's it — no code, ever.
