-- Supabase SQL Editor mai sirf yeh file run karein (purana data safe rahega)

create table if not exists public.downloads (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) <= 200),
  description text not null default '' check (char_length(description) <= 1000),
  file_url text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.downloads enable row level security;

-- sab dekh aur download kar sakte hain, add / edit / delete sirf admin
drop policy if exists "read downloads" on public.downloads;
create policy "read downloads" on public.downloads for select using (true);
drop policy if exists "admin downloads" on public.downloads;
create policy "admin downloads" on public.downloads for all using (public.is_admin()) with check (public.is_admin());
grant all on public.downloads to anon, authenticated;

-- files ke liye bucket: max 20 MB
insert into storage.buckets (id, name, public, file_size_limit)
values ('downloads', 'downloads', true, 20971520)
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit;

drop policy if exists "admin upload downloads" on storage.objects;
create policy "admin upload downloads" on storage.objects for insert with check (bucket_id = 'downloads' and public.is_admin());
drop policy if exists "admin read downloads" on storage.objects;
create policy "admin read downloads" on storage.objects for select using (bucket_id = 'downloads' and public.is_admin());
drop policy if exists "admin delete downloads" on storage.objects;
create policy "admin delete downloads" on storage.objects for delete using (bucket_id = 'downloads' and public.is_admin());

notify pgrst, 'reload schema';
