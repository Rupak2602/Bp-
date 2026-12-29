create table if not exists public.bp_readings (
  id smallint primary key default 1 check (id = 1),
  reading smallint check (reading between 60 and 140),
  updated_at timestamptz not null default now()
);
insert into public.bp_readings (id) values (1) on conflict do nothing;

create table if not exists public.login_attempts (
  key text primary key, hits int not null, started timestamptz not null
);

-- Atomic counter with a 15 minute window
create or replace function public.register_attempt(k text) returns int
language sql set search_path = '' as $$
  insert into public.login_attempts as a values (k, 1, now())
  on conflict (key) do update set
    hits = case when a.started < now() - interval '15 minutes' then 1 else a.hits + 1 end,
    started = case when a.started < now() - interval '15 minutes' then now() else a.started end
  returning hits;
$$;
