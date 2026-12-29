alter table public.bp_readings enable row level security;
alter table public.login_attempts enable row level security;

revoke all on public.bp_readings, public.login_attempts from anon, authenticated;
grant select on public.bp_readings to anon, authenticated;
grant select, update on public.bp_readings to service_role;
grant select, insert, update, delete on public.login_attempts to service_role;

drop policy if exists "public read" on public.bp_readings;
create policy "public read" on public.bp_readings for select to anon, authenticated using (true);

revoke execute on function public.register_attempt(text) from public, anon, authenticated;
grant execute on function public.register_attempt(text) to service_role;

-- Realtime (run once)
alter publication supabase_realtime add table public.bp_readings;
