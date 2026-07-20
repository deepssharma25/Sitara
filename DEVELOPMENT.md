# Sitara — app (React + TypeScript + Tailwind + Supabase)

This is the real application built from the design handoff (`README.md`). This
first slice implements the **kid Today screen** and the **completion flow**,
with **real passwordless email login** and **real photo upload** — the two
things the prototype only mocked.

## Stack & why

| Layer      | Choice                              | Why |
| ---------- | ----------------------------------- | --- |
| UI         | React 18 + TypeScript + Vite        | Maps cleanly to the prototype's component structure. |
| Styling    | Tailwind CSS, driven by CSS tokens  | The exact Sitara tokens live in `src/styles/tokens.css`; Tailwind utilities (`bg-card`, `text-ink2`…) resolve to those variables, so light/dark/Hindi switch purely in CSS. |
| Motion     | CSS keyframes (+ Framer Motion available) | All animations ≤400ms, `prefers-reduced-motion` honored. |
| Backend    | **Supabase** (free tier)            | Postgres + passwordless **email OTP** auth (no passwords — grandparent-friendly) + **Storage** for proof photos + Realtime + RLS. No server to host. |

### The zero-setup trick

The app runs immediately with **no backend**. When `VITE_SUPABASE_URL` /
`VITE_SUPABASE_ANON_KEY` are absent, it uses:

- a **localStorage** repository seeded with the demo family, and
- a **demo auth** service where the code is always `1234`.

Set those two env vars and it transparently switches to real Supabase auth +
Postgres + Storage. The UI code doesn't change — see `src/data/index.ts` and
`src/auth/authService.ts` for the switch.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
```

Demo login: use **deeps@gmail.com** (or any email) and the code **1234**.

```bash
npm run build      # typecheck + production build
npm run typecheck
```

## Connect the real backend (optional)

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor** → run `supabase/schema.sql` (tables, RLS, Storage bucket).
3. **Authentication → Providers → Email** → enable **Email OTP**.
4. Copy `.env.example` to `.env` and fill in the URL + anon key
   (Settings → API).
5. Sign in once with the email that should own the demo family, then edit
   `supabase/seed.sql` (set `owner_email`) and run it to seed data.
6. Restart `npm run dev`. Login now sends a real email code, and completing a
   chore uploads the photo to the `chore-photos` Storage bucket.

## Architecture

```
src/
  icons/            Ported brand SVGs (Tara, avatars, task art, FX) + typed facade
  styles/           Design tokens (verbatim) + Tailwind entry
  domain/           Types + seed data (shared by mock repo and SQL seed)
  lib/supabase.ts   Client + isSupabaseConfigured
  data/             repository.ts contract → mockRepo | supabaseRepo (index.ts picks)
  auth/             authService (demo | supabase) + AuthProvider
  app/              SettingsProvider (theme/lang), AppDataProvider (family + mutations)
  screens/
    AuthScreen.tsx  Two-step email OTP
    kid/            KidShell (nav), KidToday, TaskCard, DoneFlow (real camera)
  App.tsx           Providers + route (signed-out → auth, signed-in → kid app)
```

### Task state machine (preserved from the spec)

`pending → awaiting (½ star, photo taken) → verified (full star)` with
`awaiting → redo → awaiting`. Completing a chore uploads the photo and moves it
to `awaiting`; the full star is credited only on adult verification.

## What's mocked vs. real now

- ✅ **Email login** — real OTP via Supabase (`signInWithOtp`/`verifyOtp`);
  demo code `1234` only when no backend is configured.
- ✅ **Photo capture & upload** — real `getUserMedia` camera with a native
  file-picker fallback; uploads to Supabase Storage (object URL in demo mode).
- ✅ Kid Today screen, completion flow, task sorting, theme + bilingual toggles.
- ✅ **Star Wallet** — spendable + lifetime stars, "+½ on the way" from awaiting
  chores, goal progress, and the coupons list.
- ✅ **Reward Shop** — privilege grid, affordable/locked states, set-as-goal,
  redeem → confirm → coupon (SITA-####) via `repo.redeemReward` (deducts stars,
  creates a pending coupon that shows up in the Wallet).
- ✅ **Garden** — a winding "unlock road" of Indian season/festival themes
  (Sprout → Monsoon → Diwali → Holi → Harvest → Himalayan → Starlit Sky),
  unlocked by lifetime stars.
- ✅ **Parent console (5 tabs: Home · Verify · Assign · Rewards · Profile)** —
  Home is a dashboard folding in the old Insights (greeting, review-to-approve
  CTA, at-a-glance metric tiles incl. a >1hr avg-wait nudge, per-child cards with
  a verified/awaiting split, family-favourite chore). Verify (approve credits the
  full star + can advance the garden; ask-to-redo), Assign (3-step wizard →
  creates a chore), Rewards (approve/return coupons, price steppers, add
  privilege), Profile (household members, theme, language, sign out).
- ✅ **Consistent responsive navigation** — a **left sidebar on web (≥768px)**
  and a **floating bottom nav on mobile**, shared by BOTH the kid and parent
  shells (`ShellLayout`). Layout is token-driven (`--shell/--sbar/--bnav`,
  `--grid2/3`) and flips at the 768px / 1024px breakpoints.
- ⬜ Next slices: the dedicated verifier (grandparent/didi) screen; kid Streak
  detail; family weekly-goal wiring; and per-theme companion art.

## Languages

Sitara speaks **English, हिंदी, ಕನ್ನಡ, தமிழ், తెలుగు** — the **whole app**, kid AND
parent, follows the chosen language. Switch via the top-bar picker or parent
**Settings → App language**.

- `src/i18n/languages.ts` — the language list (+ how to add one)
- `src/i18n/strings.ts` — UI copy, keyed. Missing keys fall back to English.
- `src/i18n/quotes.ts` — fun Tara lines, rotate daily, per screen
- Localized **data** (chore/reward/garden names) lives in the domain + a `jsonb`
  column in Postgres — so adding a language never needs a DB migration.

**Adding a language** = add its code to `languages.ts`, then fill the same keys
in `strings.ts` / `quotes.ts` / the domain data. TypeScript flags what's missing.

⚠️ **Translations need a native-speaker review before shipping to families.**
They were authored by the team, not by native speakers — the playful lines
especially, where tone matters more than literal accuracy.

**Known limit:** presets are translated, but a chore a parent *types themselves*
exists only in the language they typed it in. Auto-translating user content
would need a translation API — a product decision, not a bug.

## Roles & how to switch

After login the demo email (`deeps@gmail.com`) lands on the **parent console**;
other emails default to the kid app. A **DEMO role switcher** in the top bar
(Kid / Parent) hops between them while building — a dev affordance, not a
production feature (real users see only their own role).
