-- POONGSAAN LIFE leaderboard schema.
-- This file is a reference for the current scores table. Run only if a migration is needed.
-- Anonymous Sign-Ins must be enabled in Supabase Auth.

create table if not exists public.scores (
  id bigint generated always as identity primary key,
  player_id uuid references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 12),
  gender text not null default 'female' check (gender in ('female','male')),
  score integer not null default 0,
  summary text,
  achievements text[] not null default '{}',
  university_score integer not null default 0 check (university_score between 0 and 300),
  popularity_score integer not null default 0 check (popularity_score between 0 and 200),
  relationship_score integer not null default 0 check (relationship_score between 0 and 150),
  activity_score integer not null default 0 check (activity_score between 0 and 150),
  teacher_score integer not null default 0 check (teacher_score between 0 and 100),
  growth_score integer not null default 0 check (growth_score between 0 and 100),
  total_score integer generated always as (
    university_score + popularity_score + relationship_score +
    activity_score + teacher_score + growth_score
  ) stored,
  overall integer generated always as (
    (40 + round((university_score + popularity_score + relationship_score +
    activity_score + teacher_score + growth_score) * 0.059))::integer
  ) stored,
  grade text not null default '입학 전',
  ending text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.scores add column if not exists player_id uuid references auth.users(id) on delete cascade;
alter table public.scores add column if not exists gender text not null default 'female';
alter table public.scores add column if not exists university_score integer not null default 0;
alter table public.scores add column if not exists popularity_score integer not null default 0;
alter table public.scores add column if not exists relationship_score integer not null default 0;
alter table public.scores add column if not exists activity_score integer not null default 0;
alter table public.scores add column if not exists teacher_score integer not null default 0;
alter table public.scores add column if not exists growth_score integer not null default 0;
alter table public.scores add column if not exists total_score integer generated always as (
  university_score + popularity_score + relationship_score + activity_score + teacher_score + growth_score
) stored;
alter table public.scores add column if not exists overall integer generated always as (
  (40 + round((university_score + popularity_score + relationship_score + activity_score + teacher_score + growth_score) * 0.059))::integer
) stored;
alter table public.scores add column if not exists grade text not null default '입학 전';
alter table public.scores add column if not exists ending text;
alter table public.scores add column if not exists updated_at timestamptz not null default now();

create unique index if not exists scores_player_id_idx on public.scores(player_id) where player_id is not null;
create index if not exists scores_ranking_idx on public.scores(total_score desc, university_score desc, created_at asc);

alter table public.scores enable row level security;
drop policy if exists "Public can read rankings" on public.scores;
create policy "Public can read rankings" on public.scores for select to anon, authenticated using (true);
drop policy if exists "Players can insert their own score" on public.scores;
create policy "Players can insert their own score" on public.scores for insert to authenticated with check (auth.uid() = player_id);
drop policy if exists "Players can update their own score" on public.scores;
create policy "Players can update their own score" on public.scores for update to authenticated using (auth.uid() = player_id) with check (auth.uid() = player_id);

grant select on public.scores to anon, authenticated;
grant insert, update on public.scores to authenticated;
grant usage, select on sequence public.scores_id_seq to authenticated;
