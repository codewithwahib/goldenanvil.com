-- Supabase SQL Editor mai sirf yeh file aik dafa run karein (purana data safe rahega)
create table if not exists public.contacts (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) <= 200),
  email text not null check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 50),
  message text not null check (char_length(message) <= 5000),
  created_at timestamptz not null default now()
);
alter table public.contacts enable row level security;
drop policy if exists "send contact" on public.contacts;
create policy "send contact" on public.contacts for insert with check (true);
drop policy if exists "admin read contacts" on public.contacts;
create policy "admin read contacts" on public.contacts for select using (public.is_admin());
drop policy if exists "admin delete contacts" on public.contacts;
create policy "admin delete contacts" on public.contacts for delete using (public.is_admin());
grant insert, select, delete on public.contacts to anon, authenticated;
