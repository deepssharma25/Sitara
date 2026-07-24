-- ============================================================================
-- Sitara — Supabase schema (free-tier friendly).
--
-- Run this in your Supabase project (SQL Editor) once. It creates the family
-- data model, a public Storage bucket for chore proof photos, and Row-Level
-- Security so each signed-in adult only sees their own family.
--
-- Auth is passwordless email OTP (configured in the dashboard, no SQL needed):
--   Authentication → Providers → Email → enable "Email OTP".
--
-- NOTE: this is the MVP shape used by the app today — a chore and the state of
-- its current instance live together in `tasks`. Splitting `tasks` (template)
-- from `task_instances` (per-day history) is a clean later migration.
-- ============================================================================

-- ---- Tables ---------------------------------------------------------------

create table if not exists families (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'My family',
  weekly_goal int not null default 40,
  created_at timestamptz not null default now()
);

create table if not exists adults (
  id text primary key,
  family_id uuid not null references families (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  name text not null,
  role text not null check (role in ('parent', 'grandparent', 'helper')),
  avatar text not null default 'monkey'
);
create index if not exists adults_family_idx on adults (family_id);
create index if not exists adults_user_idx on adults (user_id);

create table if not exists kids (
  id text primary key,
  family_id uuid not null references families (id) on delete cascade,
  name text not null,
  age int not null,
  avatar text not null,
  stars int not null default 0,
  lifetime int not null default 0,
  goal_id text,
  streak int not null default 0,
  best int not null default 0,
  week_map jsonb not null default '[false,false,false,false,false,false,false]',
  pin text
);
create index if not exists kids_family_idx on kids (family_id);

create table if not exists rewards (
  id text primary key,
  family_id uuid not null references families (id) on delete cascade,
  -- Localized: {"en":"…","hi":"…","kn":"…","ta":"…","te":"…"}. JSONB (not one
  -- column per language) so adding a language never needs a migration.
  title jsonb not null,
  icon text not null,
  price int not null,
  limit_count int,               -- how many times per period (null = no limit)
  limit_per text check (limit_per in ('day', 'week', 'month'))
);
create index if not exists rewards_family_idx on rewards (family_id);

create table if not exists tasks (
  id text primary key,
  family_id uuid not null references families (id) on delete cascade,
  kid_id text not null references kids (id) on delete cascade,
  icon text not null,
  title jsonb not null,          -- localized, see rewards.title
  stars int not null check (stars between 1 and 3),
  freq text not null check (freq in ('once', 'repeats')),
  days int[],                    -- exact weekdays (0=Mon..6=Sun) when freq='repeats'
  on_date date,                  -- the day a one-time chore is due
  starts_on date,                -- first day a repeating chore runs
  ends_on date,                  -- last day it runs (open-ended if null)
  remind_at text,                -- "HH:MM" routine time, optional
  state text not null default 'pending' check (state in ('pending', 'awaiting', 'verified', 'redo')),
  verified_by text,
  redo_note jsonb,               -- localized friendly note
  praise jsonb,                  -- localized word of praise on approval
  completed_at timestamptz,
  photo_url text,
  created_at timestamptz not null default now()
);
create index if not exists tasks_family_idx on tasks (family_id);
create index if not exists tasks_kid_idx on tasks (kid_id);

create table if not exists redemptions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families (id) on delete cascade,
  kid_id text not null references kids (id) on delete cascade,
  reward_id text not null references rewards (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved')),
  code text not null,
  created_at timestamptz not null default now()
);
create index if not exists redemptions_family_idx on redemptions (family_id);
create index if not exists redemptions_kid_idx on redemptions (kid_id);

-- Timestamped activity log: every completion / verification / redo, stamped
-- with the exact time it happened. Powers the weekly view and wait-time reads.
create table if not exists events (
  id text primary key,
  family_id uuid not null references families (id) on delete cascade,
  kid_id text not null references kids (id) on delete cascade,
  task_id text references tasks (id) on delete set null,
  type text not null check (type in ('assigned', 'completed', 'verified', 'redo', 'bonus')),
  at timestamptz not null default now(),
  stars int not null default 0,
  by text,                       -- grown-up who granted a bonus star
  note text                      -- short appreciation note on a bonus
);
create index if not exists events_family_idx on events (family_id);
create index if not exists events_kid_at_idx on events (kid_id, at);

-- ---- Helper: family_id of the signed-in user ------------------------------

create or replace function current_family_id()
returns uuid
language sql
security definer
stable
as $$
  select family_id from adults where user_id = auth.uid() limit 1
$$;

-- ---- Row-Level Security ---------------------------------------------------

alter table families enable row level security;
alter table adults   enable row level security;
alter table kids     enable row level security;
alter table rewards  enable row level security;
alter table tasks    enable row level security;
alter table redemptions enable row level security;
alter table events   enable row level security;

-- Adults can read/write only rows in their own family.
create policy family_rw on families
  for all using (id = current_family_id()) with check (id = current_family_id());

create policy adults_self_read on adults
  for select using (user_id = auth.uid() or family_id = current_family_id());
create policy adults_family_write on adults
  for all using (family_id = current_family_id()) with check (family_id = current_family_id());

create policy kids_rw on kids
  for all using (family_id = current_family_id()) with check (family_id = current_family_id());
create policy rewards_rw on rewards
  for all using (family_id = current_family_id()) with check (family_id = current_family_id());
create policy tasks_rw on tasks
  for all using (family_id = current_family_id()) with check (family_id = current_family_id());
create policy redemptions_rw on redemptions
  for all using (family_id = current_family_id()) with check (family_id = current_family_id());
create policy events_rw on events
  for all using (family_id = current_family_id()) with check (family_id = current_family_id());

-- ---- Storage bucket for chore proof photos --------------------------------

insert into storage.buckets (id, name, public)
values ('chore-photos', 'chore-photos', true)
on conflict (id) do nothing;

-- Signed-in users may upload; anyone may read (bucket is public for simple <img>).
create policy "chore photos are readable"
  on storage.objects for select using (bucket_id = 'chore-photos');
create policy "authenticated can upload chore photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'chore-photos');
create policy "authenticated can update chore photos"
  on storage.objects for update to authenticated
  using (bucket_id = 'chore-photos');
