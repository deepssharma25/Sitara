# Handoff: Sitara — Chore Gamification for Indian Households

## Overview
**Sitara** is a playful, cartoon-forward chore-gamification web app for Indian families with kids aged 5–15. Kids complete small home "quests" (water the tulsi, clear your plate, feed the pet), snap a photo, and earn **stars** — half a star instantly, the full star once an adult verifies. Stars buy **privileges only** (screen-time, later bedtime, pick Sunday's meal, choose the weekend outing) — **never cash**. A mascot, **Tara the Star**, reacts to progress throughout.

The signature feature is **multi-adult verification**: a parent, grandparent (Dadi), or house help (Anita didi) can all approve tasks. There is a dedicated ultra-simple, extra-large, bilingual verifier screen for grandparents/helpers.

## About the Design Files
The files in this bundle (`Sitara.dc.html`, `icons.js`) are **design references created in HTML** — a high-fidelity interactive prototype showing the intended look, motion, and behavior. **They are not production code to copy directly.**

`Sitara.dc.html` is authored in a bespoke internal HTML-templating format ("Design Component" / `<x-dc>` + a `Component` logic class). **Do not try to reuse this runtime.** Treat it as an executable spec: read the template for structure/styling and the logic class for state and behavior, then **recreate it in a real stack** using that stack's established patterns and libraries.

If no codebase exists yet, the recommended target is **React + TypeScript + Tailwind CSS** (or Next.js if you want the backend in the same repo), which maps cleanly to how the prototype is organized.

## Fidelity
**High-fidelity (hifi).** Colors, typography, spacing, radii, shadows, copy, and interactions are final and intentional. Recreate the UI faithfully. The one deliberate placeholder is **photo capture** — the "camera" is mocked; wire it to a real file/camera input in production.

## Tech-stack recommendation (full-stack)
- **Frontend:** React + TypeScript, Tailwind CSS, Framer Motion for the springs/celebrations. All icons/mascot are inline SVG (see `icons.js`) — port them to React components or an icon module; do not swap for a generic icon set, they carry the brand.
- **State:** the prototype runs entirely on in-memory state. In production, lift to a server. Suggested model below.
- **Backend:** any REST/GraphQL API. Entities: `Family`, `User` (role: parent | grandparent | helper | kid), `Task`, `TaskInstance` (state machine), `Reward`, `Redemption`, `HistoryEvent`.
- **Auth:** prototype uses a **mock email code** flow (see Auth section). Replace with real passwordless email OTP / magic link, or your provider of choice. There is **no password** by design — keep it simple for non-technical grandparents.
- **Photo upload:** replace the mocked camera with real capture → object storage (S3/GCS), store URL on the `TaskInstance`.
- **Realtime (nice-to-have):** verification and redemption approvals feel best as live updates (websockets / SSE) so a kid's star lands the moment Dadi taps Approve.

## Roles & Demo Mode
Five entry points (the prototype exposes a **role switcher in the header** for demo purposes — this is a DEMO affordance, not a production feature; real users see only their own role after login):
- **auth** → sign-in / sign-up
- **onboarding** → first-run family setup
- **kid** → the child experience
- **parent** → the management console
- **verifier** → the simplified grandparent/helper screen

---

## Screens / Views

### AUTH — Sign in / Sign up (mock email code)
- **Purpose:** passwordless entry. Existing family signs in; a new email starts onboarding.
- **Layout:** centered single column, max-width 430px, vertically centered.
- **Step 1 — Email:** Tara (happy mood) floating at top → H1 "Welcome to Sitara" (Baloo 2 34px/800) → card with email `<input type="email">`, error slot (`role="alert"`, shake animation), marigold "Get code →" button. Below a divider: dashed teal "Use the demo family's email (deeps@gmail.com)" prefill button + helper text.
- **Step 2 — Code:** Tara (wait mood) → H1 "Enter the code" → "Sent to {email}" → "Wrong email? Change it" → 4-digit code input (letter-spacing 14px, centered), hint chip "the demo code is 1234", Verify button (auto-submits at 4 digits), Resend button with 30s countdown.
- **Edge cases handled:** empty email, invalid email format (regex `^[^\s@]+@[^\s@]+\.[^\s@]+$`), empty/short code, wrong code (clears input + shake + error), resend throttle (30s), "change email" resets cleanly, in-flight "Sending…"/"Checking…" disabled states, timers cancelled on unmount / navigation.
- **Routing rule:** code `1234` = success. Email `deeps@gmail.com` → signs into existing family as **parent**. Any other valid email → **onboarding**. (In production: real code send/verify; route by whether the account exists.)

### ONBOARDING — 3-screen intro + family setup + kid picker
- **Intro (Do → Snap → Star):** three swipeable slides, floating cartoon icons, step label + H1 + body, progress dots, marigold Next. "Skip — try the demo" top-right.
- **Family setup:** editable kid rows (name input + age stepper 5–15 + avatar), adult rows (name + role segmented control: parent / grandparent / helper), kid-screen language toggle (English / हिंदी). Back + "Now the fun part →".
- **Kid picker (per kid):** "Hand the phone to {kid}" — 3×2 avatar grid (tiger, peacock, elephant, parrot, monkey, panda) + first reward-goal list. Advances kid-by-kid, then lands in the kid Today screen.

### KID — Today (the heart of the product)
- **Purpose:** ≤5 task cards, one-tap "Done!". Under 30s, then exit.
- **Layout:** mobile single column, max-width 600px, pill bottom-nav (Today / Stars / Shop / Garden).
- **Header:** avatar in marigold ring, "Namaste! / {name}", Tara (idle floaty, glows in dark). Streak button (growing flame) + today progress bar.
- **Task card:** 76px rounded icon tile, title (Baloo 2 19px), star-value chip, state chip, and a big action button. States: **pending** (marigold "Done!" ≥56px), **awaiting** (½-star wiggle + "Tara is telling a grown-up…" pulse), **verified** (full star pips + "Shabash from {name}!"), **redo** (teal "Again!" + friendly note). Cards sort redo → pending → awaiting → verified.
- **Empty state:** sleeping Tara, "No chores yet — enjoy your day!"

### KID — Done flow (completion animation — signature moment)
Full-screen overlay, 3 beats: **camera** (dashed frame, floating task icon, 84px shutter) → **flash** (polaroid pops, white flash ~500ms) → **celebrate** (Tara cheer + star-burst FX + "+½ ★", "Tara is telling a grown-up!"). Auto-advances (~3.4s) or on "Yay!". Sets the task to `awaiting`.

### KID — Star Wallet
Giant animated star count, lifetime badge, "+½ on the way" pulse when tasks await, goal card with animated progress bar to chosen reward, "My coupons" list (pending / approved).

### KID — Reward Shop
Responsive card grid of privileges. Each: cartoon icon, title, star price, "Get it!" (affordable) or "{n} ✦ more to go" (locked, disabled), "Set as goal / My goal ✦" toggle. Redeem → confirm dialog → animated coupon overlay (dashed ticket, code `SITA-####`, "waiting for a grown-up"). Footer reminder: "Privileges only — stars never buy money things."

### KID — Garden (companion progression)
Companion grows every **25 lifetime stars**: sprout → little plant → tree → magic garden. Big floating companion, stage name, progress bar to next stage, 4-stage path strip, Tara encouragement line. Level-up fires a celebration overlay (see Celebrations).

### KID — Streak
Big flame + day count, "best ever" badge, 7-day week map (flame in filled days, today ringed in teal).

### VERIFIER — Grandparent / Didi (ultra-simple, signature)
- **Purpose:** dead-simple approval for non-technical adults. Extra-large text, ≥72px buttons, bilingual.
- **Layout:** single column, max-width 560px. H1 "Check the work / काम देखिए". "I am · मैं हूँ" chips (Dadi / Anita didi) select who's verifying.
- **Card:** kid avatar + name + "time ago" + star chip, big 190px mock photo, task title in EN **and** Hindi, then **✓ Approve / ठीक है** (teal, flex 1.35) and **↺ Redo / फिर से** (outlined). Approve → confetti + star-burst celebration. Redo → friendly-note picker (no scolding). Empty: sleeping Tara "All checked! / सब हो गया!".

### PARENT — Dashboard
Sidebar (≥768px) / bottom-nav (mobile). Greeting, verification-queue CTA banner (count of chores awaiting shabash), family-streak + weekly-goal cards, per-child cards (avatar, stars, streak, progress bar, task list with state chips, "+ Assign a chore").

### PARENT — Assign (3 steps)
① pick child → ② task library (9 cartoon presets + custom: pick icon + name) → ③ details (frequency: once / daily / weekends; star value 1–3 as tappable pips). Progress indicator, back nav, disabled submit until valid. Submit prepends task + toast.

### PARENT — Verification queue
Larger desktop-friendly cards: mock photo, kid, time-ago, star value, title, Approve / Ask-to-redo. Approve fires celebration + advances companion level if a 25-star threshold is crossed. Empty state with sleeping Tara.

### PARENT — Rewards manager
Coupon-approval section (approve → toast; "return stars" → refunds + removes). Privilege menu with per-reward star-price steppers. "+ New privilege" inline form: name, icon picker, price stepper, save.

### PARENT — Insights
Completed-vs-verified 7-day grouped bar chart (marigold vs teal, legend). Avg time-to-verify stat with **>1hr warning** (redo-color callout suggesting Dadi/didi help). Most-loved chore. Per-child weekly trend mini-bars.

### PARENT — Settings
Household member list (avatar + role badge) + "add member". Theme control (Light / Dark / **Auto** = system). Kid-screen language (English / हिंदी). Weekly family-goal stepper. House-rule reminder card. **Log out** (returns to auth).

### SHARED — Celebrations
- **Approve:** star-burst + "+{n} for {kid}!".
- **Level-up:** companion + Tara cheer, "{kid}'s garden grew into a {stage}!".
- **Weekly family goal met:** full-screen confetti, family avatars pop in, "Family goal smashed!".
- **Coupon created:** animated dashed ticket with code.
All use `popIn` spring; confetti/burst are FX components in `icons.js`.

---

## Interactions & Behavior
- **Instant partial feedback:** marking done → immediate ½ star + Tara animation; full star only on adult verify. This is a core product rule — preserve it.
- **Task state machine:** `pending → awaiting (½ star, photo taken) → verified (full star, +stars, +lifetime)` OR `awaiting → redo (friendly note) → awaiting` again.
- **Verification credits stars** to the kid's spendable balance AND lifetime total; lifetime crossing a 25-multiple queues a level-up celebration shown next time that kid's view opens.
- **Redemption:** redeem deducts stars immediately + creates a `pending` coupon; parent approve confirms, decline refunds stars.
- **Animations:** all ≤400ms. `popIn` (spring `cubic-bezier(.34,1.56,.64,1)`), `fadeUp` (0.35s), `floaty` (idle 3s loop), `wiggle`, `pulseSoft`, flame `flick`, confetti fall (~2s), burst (0.8s), photo `flash` (0.5s), error `shake` (0.3s).
- **`prefers-reduced-motion: reduce`** → all animation/transition durations forced to ~0. Must be honored.
- **Bilingual:** English ⇄ Hindi toggles via a body class flipping `--en`/`--hi` display tokens; kid & verifier copy is bilingual, parent console is English.
- **Responsive:** kid/verifier mobile-first 360px; parent bottom-nav <768px, sidebar ≥768px, roomier ≥1024px. Breakpoints drive layout via CSS custom properties.

## State Management
Prototype state (port to server + client store):
- `session`: phase (auth/onboarding/app), role, activeKidId, theme (light/dark/system), lang (en/hi).
- `auth`: step, email, code, error, sending, verifying, resendIn.
- `kids[]`: id, name, age, avatar, stars (spendable), lifetime, goalId, streak, best, weekMap[7], trend[7].
- `adults[]`: id, name, role (parent/grandparent/helper), avatar.
- `tasks[]`: id, kidId, icon, title(en/hi), stars(1–3), freq, state, verifiedBy, redoNote, minutesAgo.
- `rewards[]`: id, title(en/hi), icon, price.
- `redemptions[]`: id, kidId, rewardId, status (pending/approved), code.
- `history`: completed[7], verified[7], delays[7] (minutes); `weekStars`, `weekGoal`, `familyStreak`.
- Transient UI: doneFlow, celebration, redoDialog, shopConfirm, assign wizard, addReward, toast.

**Server transitions to expose as endpoints:** send/verify code, complete task (kid), verify/redo task (adult), redeem reward (kid), approve/decline redemption (adult), create/assign task, create/update reward, update settings.

## Design Tokens

**Fonts:** Baloo 2 (500–800) — headings, buttons, numbers, playful labels. Nunito (400–800) — body/UI.

**Color — Light:** bg `#FFF4E3`, bg2 `#FAE8CC`, card `#FFFCF5`, card2 `#FBEDD6`, ink `#38281A`, ink2 `#77614C`, ink3 `#A68F76`, line `rgba(122,86,44,.16)`, marigold `#FFAD33`, marigold-deep `#D98A0F`, on-marigold `#472A00`, teal `#0E8176`, teal-deep `#0A5F57`, on-teal `#FFFFFF`, teal-text `#0E8176`, star `#FFB300`, good `#2E8F55`, redo `#C9432B`, focus `#8A5CF6`.

**Color — Dark:** bg `#141639`, bg2 `#1B1E4B`, card `#20244F`, card2 `#2A2E60`, ink `#F2EFFF`, ink2 `#BCB9E2`, ink3 `#8E8BBE`, line `rgba(170,170,255,.16)`, marigold `#FFB44D`, on-marigold `#3A2300`, teal `#2FD0BF`, on-teal `#04312C`, teal-text `#4FDCCD`, star `#FFD75E`, good `#4CC97E`, redo `#FF8563`, focus `#A78BFF`, plus a twinkling starfield overlay. Always pair accent backgrounds with the matching `on-*` token for AA text contrast.

**Radius:** buttons/chips 999px (pill); cards 18–34px; tiles 11–22px.
**Shadows:** sm `0 4px 12px rgba(158,109,39,.11)`; card `0 10px 26px rgba(158,109,39,.13)`; dark mode uses black-based shadows. Chunky buttons use a solid offset "shadow" (`0 5px 0 {deep}`) that collapses on press.
**Touch targets:** ≥44px everywhere; kid primary ≥56px; verifier ≥72px.
**Motion budget:** ≤400ms; springs for celebratory pops.

## Accessibility
- AA contrast in both themes (on-color tokens for text on accents).
- Visible focus ring: `3px solid var(--focus)` with offset on all interactive elements.
- `prefers-reduced-motion` fully honored.
- Labels on inputs; `role="alert"` on validation errors; decorative SVG `aria-hidden`; `aria-label` on icon-only buttons.
- Kid & verifier: icon-forward, minimal words, bilingual, oversized targets.

## Assets
All artwork is **bespoke inline SVG** in `icons.js` — no external images or icon fonts.
- **Task/reward icons:** plate, plant (tulsi), socks, bottle, table, shoes, pet, bag, broom, diya, screen, meal, kite, moon, movie, ticket, starTask.
- **Kid avatars:** tiger, peacock, elephant, parrot, monkey, panda.
- **Mascot:** `Tara` with moods (happy, cheer, wait, sleep, determined).
- **Companion:** `Companion` with 4 growth stages (0–3).
- **UI glyphs:** `Glyph` (home, star, gift, leaf, chart, sliders, check, redo, plus, camera, moon, sun, users, ticket, flame, back, x, clock, warn, globe, bell).
- **FX:** `Confetti`, `Burst`, `Flame`.
Port these to your framework as components; they are the brand and should not be replaced with a generic set.

## Fonts loading
Google Fonts: `Baloo+2:wght@500;600;700;800` and `Nunito:wght@400;600;700;800`.

## Files
- `Sitara.dc.html` — the full prototype (all screens + logic + inline-styled templates). Read as the executable spec.
- `icons.js` — all SVG icon/mascot/FX source.

> Note on `Sitara.dc.html` format: it is an internal template format, not standard HTML you can ship. Read `<x-dc>…</x-dc>` for markup/styles and the `class Component extends DCLogic` block for state and handlers, then reimplement in your chosen framework.
