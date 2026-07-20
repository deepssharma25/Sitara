-- ============================================================================
-- Sitara — create YOUR family (one-time setup)
--
-- Creates a real, EMPTY family: your kids start at 0 stars with no chores and
-- no fake history. You then assign real chores from the parent console.
--
-- WHY THIS EXISTS: the app has no onboarding ("add your family") screens yet,
-- and the backend finds your data by looking up which family your login owns.
-- So the family has to exist before you first log in. Once onboarding is built,
-- this file goes away.
--
-- ── HOW TO RUN ──────────────────────────────────────────────────────────────
--  1. Run schema.sql first (creates the tables).
--  2. Log in to your live app ONCE with your email, so Supabase creates your
--     user account. (You'll see an error screen — that's expected, no family yet.)
--  3. Edit ONLY the block marked "EDIT ME" below.
--  4. Paste this whole file into Supabase → SQL Editor → Run.
--  5. Reload the app. You're in.
--
-- Avatar options (pick one per kid/adult, spelled exactly):
--   tiger · peacock · elephant · parrot · monkey · panda
-- Adult roles: parent · grandparent · helper
-- ============================================================================

do $$
declare
  -- ╔══════════════════════════════════════════════════════════════════════╗
  -- ║  EDIT ME — everything below this block is automatic                  ║
  -- ╚══════════════════════════════════════════════════════════════════════╝

  -- The email you log in with (must match EXACTLY, lowercase):
  owner_email  text := 'you@example.com';
  owner_name   text := 'Your name';

  family_name  text := 'Our family';

  -- Your first child:
  kid1_name    text := 'Aarav';
  kid1_age     int  := 8;
  kid1_avatar  text := 'tiger';

  -- Your second child (leave kid2_name empty '' if you only have one):
  kid2_name    text := 'Diya';
  kid2_age     int  := 12;
  kid2_avatar  text := 'peacock';

  -- Other grown-ups who can approve chores.
  -- Leave a name empty '' to skip that person.
  adult2_name  text := 'Dadi';        adult2_role text := 'grandparent'; adult2_avatar text := 'elephant';
  adult3_name  text := 'Anita didi';  adult3_role text := 'helper';      adult3_avatar text := 'parrot';

  -- ╔══════════════════════════════════════════════════════════════════════╗
  -- ║  Stop editing here                                                   ║
  -- ╚══════════════════════════════════════════════════════════════════════╝

  fam       uuid;
  owner_uid uuid;
begin
  select id into owner_uid from auth.users where lower(email) = lower(owner_email) limit 1;
  if owner_uid is null then
    raise exception
      'No account found for %. Log in to the app once with that email first, then re-run this. (Check for typos — it must match exactly.)',
      owner_email;
  end if;

  -- Friendlier than a raw "duplicate key" error if you run this twice.
  if exists (select 1 from adults where user_id = owner_uid) then
    raise exception
      'A family already exists for %. To start over: Supabase → Table Editor → delete the row in "families" (everything else clears with it), then re-run.',
      owner_email;
  end if;

  insert into families (name) values (family_name) returning id into fam;

  -- You (the owner) — this row is what links your login to the family.
  insert into adults (id, family_id, user_id, name, role, avatar)
  values ('owner', fam, owner_uid, owner_name, 'parent', 'monkey');

  if adult2_name <> '' then
    insert into adults (id, family_id, user_id, name, role, avatar)
    values ('adult2', fam, null, adult2_name, adult2_role, adult2_avatar);
  end if;

  if adult3_name <> '' then
    insert into adults (id, family_id, user_id, name, role, avatar)
    values ('adult3', fam, null, adult3_name, adult3_role, adult3_avatar);
  end if;

  -- Kids start clean: 0 stars, 0 lifetime, no streak, no chores.
  insert into kids (id, family_id, name, age, avatar, stars, lifetime, goal_id, streak, best, week_map)
  values ('kid1', fam, kid1_name, kid1_age, kid1_avatar, 0, 0, null, 0, 0,
          '[false,false,false,false,false,false,false]');

  if kid2_name <> '' then
    insert into kids (id, family_id, name, age, avatar, stars, lifetime, goal_id, streak, best, week_map)
    values ('kid2', fam, kid2_name, kid2_age, kid2_avatar, 0, 0, null, 0, 0,
            '[false,false,false,false,false,false,false]');
  end if;

  -- Starter privileges. Edit the prices later in the app (Rewards → steppers),
  -- or add your own with "+ New privilege". Titles are localized.
  insert into rewards (id, family_id, title, icon, price) values
    ('screen',  fam, '{"en":"30 min extra screen time","hi":"30 मिनट एक्स्ट्रा स्क्रीन टाइम","kn":"30 ನಿಮಿಷ ಹೆಚ್ಚು ಸ್ಕ್ರೀನ್ ಟೈಮ್","ta":"30 நிமிடம் கூடுதல் ஸ்கிரீன் நேரம்","te":"30 నిమిషాలు అదనపు స్క్రీన్ టైమ్"}', 'screen', 10),
    ('meal',    fam, '{"en":"Pick Sunday''s special meal","hi":"संडे का खाना तुम चुनो","kn":"ಭಾನುವಾರದ ಊಟ ನೀನೇ ಆರಿಸು","ta":"ஞாயிறு உணவை நீ தேர்வு செய்","te":"ఆదివారం భోజనం నువ్వే ఎంచుకో"}', 'meal', 15),
    ('bedtime', fam, '{"en":"30 min later bedtime (Friday)","hi":"शुक्रवार को देर से सोना","kn":"ಶುಕ್ರವಾರ 30 ನಿಮಿಷ ತಡವಾಗಿ ಮಲಗು","ta":"வெள்ளிக்கிழமை 30 நிமிடம் தாமதமாக தூங்கு","te":"శుక్రవారం 30 నిమిషాలు ఆలస్యంగా నిద్ర"}', 'moon', 12),
    ('movie',   fam, '{"en":"Movie night — your pick","hi":"मूवी नाइट — तुम्हारी पसंद","kn":"ಸಿನಿಮಾ ರಾತ್ರಿ — ನಿನ್ನ ಆಯ್ಕೆ","ta":"திரைப்பட இரவு — உன் தேர்வு","te":"సినిమా రాత్రి — నీ ఎంపిక"}', 'movie', 18),
    ('outing',  fam, '{"en":"Choose the weekend outing","hi":"वीकेंड की सैर तुम चुनो","kn":"ವಾರಾಂತ್ಯದ ಸುತ್ತಾಟ ನೀನೇ ಆರಿಸು","ta":"வார இறுதி சுற்றுலா நீ தேர்வு செய்","te":"వారాంతం విహారం నువ్వే ఎంచుకో"}', 'kite', 25);

  -- No chores seeded on purpose — assign real ones from the parent console.
  raise notice 'Family "%" created. Reload the app and assign your first chore.', family_name;
end $$;
