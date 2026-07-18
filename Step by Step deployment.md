# Deploying Sitara — a click-by-click guide

Written for someone who has never deployed anything. Nothing here assumes you
know what a terminal, repo, or environment variable is.

**Do Part A completely and confirm you have a working link before starting Part B.**
That way, if something breaks in B, you know it's the backend — not the app.

---

# Part A — Get it live (30 min, no backend)

At the end of this you'll have a real link like `sitara-xyz.vercel.app` you can
open on any phone. It runs in **demo mode**: login code is `1234`, and data is
saved per-browser (your phone and laptop won't share data — that's expected).

## A1. Install Node.js (once)

Node is what runs the app. Download the **LTS** version from
[nodejs.org](https://nodejs.org) and install it like any normal app.

## A2. Check the app runs on your machine (once)

1. Open the **Terminal** app.
2. Point it at the project — type `cd` and a space, then **drag the project
   folder from Finder into the Terminal window**, then press **Enter**:
   ```
   cd /Users/deeps/Documents/Claude/design_handoff_sitara
   ```
   > ⚠️ **This is the #1 thing that trips people up.** Every command below must be
   > run from *inside* the project folder. If you see `~` in your prompt, you're in
   > your home folder — do this step again. Close Terminal? You must `cd` again.
3. Install the app's pieces (once, takes a minute):
   ```
   npm install
   ```
4. Try it:
   ```
   npm run dev
   ```
   Open the link it prints (`http://localhost:5173`). Log in with any email +
   code **1234**. Press **Ctrl + C** in Terminal to stop it.

If that worked, the app is healthy. Now let's put it online.

## A3. Put the code on GitHub (once)

GitHub is where your code lives online. Vercel reads it from there.

1. Make a free account at [github.com](https://github.com).
2. Install **[GitHub Desktop](https://desktop.github.com)** — a friendly app, no
   command line — and sign in.
3. In GitHub Desktop: **File → Add Local Repository** → choose your
   `design_handoff_sitara` folder.
   - It'll say "this isn't a Git repository" → click **create a repository** → **Create Repository**.
4. Click **Publish repository** (top bar).
   - ✅ **Keep "Keep this code private" ticked.** It's a work-in-progress.

> **Your secrets are safe:** the project has a `.gitignore` that stops `.env`
> (where the Supabase keys go in Part B) from ever being uploaded.

## A4. Deploy on Vercel

1. Make a free account at [vercel.com](https://vercel.com) — click **Continue with GitHub**.
2. **Add New… → Project** → find your Sitara repo → **Import**.
3. Don't change any settings — the project already has a `vercel.json` telling
   Vercel exactly what to do. Just click **Deploy**.
4. Wait ~1 minute. You get a live link. **Open it on your phone.** 🎉

**From now on**, whenever the app changes: open GitHub Desktop → write a short
note in the bottom-left box → **Commit to main** → **Push origin**. Vercel
rebuilds your link automatically in about a minute.

### ✋ Stop here and check
Open your link. Log in (any email + `1234`). Click around the kid and parent
views. Working? Good — Part A is done. You have something you can share and
user-test *today*.

---

# Part B — Wire the real backend (45 min)

Only do this when you want **real email logins** and **one shared database** so
your phone and your kid's phone see the same data.

We use [Supabase](https://supabase.com) — a free ready-made database + login
system. No servers to manage.

## B1. Create the project

1. Sign up at [supabase.com](https://supabase.com) → **New project**.
2. Name it `sitara`. Pick a **strong database password** and save it somewhere —
   you won't need it often, but you can't recover it.
3. Choose the region closest to you (e.g. **South Asia (Mumbai)**).
4. Wait ~2 minutes while it builds.

## B2. Create the tables

1. In the left sidebar: **SQL Editor** → **New query**.
2. Open `supabase/schema.sql` from the project in any text editor, **copy all of it**,
   paste into the box, click **Run**.
3. You should see *"Success. No rows returned"*. That's correct — it built the
   tables, security rules, and the photo storage bucket.

## B3. Turn on email login

1. **Authentication → Providers → Email**.
2. Make sure **Enable Email provider** is on.
3. Turn **Confirm email** OFF and make sure the email **OTP** (6-digit code) is
   enabled — Sitara uses a code, not a magic link.
4. **Save**.

> ℹ️ Supabase's free tier sends a limited number of emails per hour — fine for
> your family, not for a public launch. That's a later problem.

## B4. Get your two keys

1. **Project Settings → API**.
2. Copy these two values:
   - **Project URL** → looks like `https://abcdefgh.supabase.co`
   - **anon public** key → a long string
3. ⚠️ Only ever use the **anon public** key. Never the `service_role` one — that
   bypasses all security.

## B5. Give the keys to Vercel

1. In **Vercel → your project → Settings → Environment Variables**.
2. Add two variables (names must match **exactly**):

   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | your Project URL |
   | `VITE_SUPABASE_ANON_KEY` | your anon public key |

3. Tick all three environments (Production, Preview, Development).
4. Go to **Deployments** → the top one → **⋯ → Redeploy**.

> **Why redeploy?** These values get baked in when the app is built, so it needs
> one rebuild to pick them up. This is only needed when the keys change.

## B6. Create your family (one-time)

The app has no "add your family" screens yet, so we create it once with SQL.

1. Open your live link. Enter **your real email** → you'll get a **real 6-digit
   code by email** → enter it.
2. You'll land on an **error screen**. ✅ **This is expected** — you have an
   account, but no family yet. Don't panic.
3. Open `supabase/seed.sql`, and edit **only** the block marked **EDIT ME**:
   your email, your name, your kids' names/ages/avatars, and who else can approve.
4. Copy the whole file → Supabase **SQL Editor** → **Run**.
5. **Reload your app.** You're in — real family, 0 stars, no chores.

## B7. Use it for real

1. Go to the **parent console → Assign** and create your first real chore.
2. Hand the phone to your kid (**Kid** in the top switcher) → they tap **Done!**
   → it opens the **real camera** → they snap the finished chore.
3. Back on **Verify**, you'll see their **actual photo**. Approve it → their full
   star lands, and their garden grows.

That's the whole loop, running on a real backend. 🎉

---

## If something goes wrong

| What you see | What it means |
|---|---|
| `npm: command not found` | Node isn't installed, or reopen Terminal after installing. |
| `Could not read package.json` | You're in the wrong folder — redo step **A2.2** (`cd`). |
| Vercel build fails | Run `npm run build` locally first. If it fails there too, send me the error. |
| Error screen after login | No family yet → do **B6**. If you already did, check `owner_email` in seed.sql **exactly matches** your login email. |
| No login email arrives | Check spam. Then Supabase → **Authentication → Logs**. Free tier rate-limits emails. |
| Login works but no data | Env vars are wrong or you didn't redeploy after adding them (**B5**). |
| Photos don't upload | Camera needs **https** — your Vercel link is https, so this only bites on `localhost`. |

**Stuck?** Tell me which step number and what you see on screen — I'll walk you
through it.

## Which mode am I in?

Look at the login screen. If it says *"No backend configured — the demo code is
1234"*, you're in demo mode. If that line is gone and you get a real emailed
code, the backend is live.
