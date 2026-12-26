-- Run once in Supabase SQL Editor. Adds clients and website views; keeps existing data.
create table if not exists public.clients (id bigint generated always as identity primary key, title text not null, image_url text default '', sort int not null default 0, created_at timestamptz not null default now());
create table if not exists public.page_views (id bigint generated always as identity primary key, path text not null, visitor text not null default '', created_at timestamptz not null default now());
alter table public.clients enable row level security;
alter table public.page_views enable row level security;
drop policy if exists "read clients" on public.clients;
create policy "read clients" on public.clients for select using (true);
drop policy if exists "admin clients" on public.clients;
create policy "admin clients" on public.clients for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "add view" on public.page_views;
create policy "add view" on public.page_views for insert with check (true);
drop policy if exists "admin views" on public.page_views;
create policy "admin views" on public.page_views for select using (public.is_admin());
grant all on public.clients to anon, authenticated;
grant insert, select on public.page_views to anon, authenticated;

create or replace function public.view_stats()
returns table(day date, views int, visitors int)
language sql stable as $$
  select d::date, count(v.id)::int, count(distinct v.visitor)::int
  from generate_series((now() at time zone 'Asia/Karachi')::date - 6, (now() at time zone 'Asia/Karachi')::date, interval '1 day') d
  left join public.page_views v on (v.created_at at time zone 'Asia/Karachi')::date = d::date
  group by d order by d
$$;
grant execute on function public.view_stats() to authenticated;
