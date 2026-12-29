-- Supabase SQL Editor mai aik dafa run karein (purana data safe rahega)
insert into public.settings (key, value) values ('popup_image', '') on conflict (key) do nothing;

insert into storage.buckets (id, name, public) values ('images', 'images', true) on conflict (id) do nothing;
drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects for insert with check (bucket_id = 'images' and public.is_admin());
