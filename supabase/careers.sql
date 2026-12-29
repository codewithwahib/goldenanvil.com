-- Supabase SQL Editor mai sirf yeh file run karein (purana data safe rahega)

create table if not exists public.applications (
  id bigint generated always as identity primary key,
  job text not null check (char_length(job) <= 200),
  name text not null check (char_length(name) <= 200),
  email text not null check (char_length(email) <= 200),
  phone text not null check (char_length(phone) <= 50),
  message text not null default '' check (char_length(message) <= 5000),
  cv_path text not null check (char_length(cv_path) <= 100),
  created_at timestamptz not null default now()
);
alter table public.applications enable row level security;

-- koi bhi apply kar sakta hai, parhna aur delete sirf admin
drop policy if exists "send application" on public.applications;
create policy "send application" on public.applications for insert with check (true);
drop policy if exists "admin read applications" on public.applications;
create policy "admin read applications" on public.applications for select using (public.is_admin());
drop policy if exists "admin delete applications" on public.applications;
create policy "admin delete applications" on public.applications for delete using (public.is_admin());
grant insert, select, delete on public.applications to anon, authenticated;

-- CV ke liye private bucket: max 5 MB, sirf PDF / Word
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cvs', 'cvs', false, 5242880, array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "upload cv" on storage.objects;
create policy "upload cv" on storage.objects for insert with check (bucket_id = 'cvs');
drop policy if exists "admin read cv" on storage.objects;
create policy "admin read cv" on storage.objects for select using (bucket_id = 'cvs' and public.is_admin());
drop policy if exists "admin delete cv" on storage.objects;
create policy "admin delete cv" on storage.objects for delete using (bucket_id = 'cvs' and public.is_admin());

notify pgrst, 'reload schema';
