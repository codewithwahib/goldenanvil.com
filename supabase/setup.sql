-- WARNING: deletes this site's old tables AND their data (inquiries and subscribers too)
drop table if exists public.products, public.news, public.jobs, public.inquiries,
  public.subscribers, public.settings, public.faqs, public.admins cascade;

create table if not exists public.products (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  image_url text not null default '',
  sort int not null default 0
);
create table if not exists public.news (
  id bigint generated always as identity primary key,
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.inquiries (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) <= 200),
  email text not null check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 50),
  message text not null check (char_length(message) <= 5000),
  created_at timestamptz not null default now()
);
create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

alter table public.products enable row level security;
alter table public.news enable row level security;
alter table public.inquiries enable row level security;
alter table public.admins enable row level security;

drop policy if exists "read products" on public.products;
create policy "read products" on public.products for select using (true);
drop policy if exists "admin products" on public.products;
create policy "admin products" on public.products for all using (is_admin()) with check (is_admin());
drop policy if exists "read news" on public.news;
create policy "read news" on public.news for select using (true);
drop policy if exists "admin news" on public.news;
create policy "admin news" on public.news for all using (is_admin()) with check (is_admin());
drop policy if exists "send inquiry" on public.inquiries;
create policy "send inquiry" on public.inquiries for insert with check (true);
drop policy if exists "admin read inquiries" on public.inquiries;
create policy "admin read inquiries" on public.inquiries for select using (is_admin());
drop policy if exists "admin delete inquiries" on public.inquiries;
create policy "admin delete inquiries" on public.inquiries for delete using (is_admin());

insert into storage.buckets (id, name, public) values ('images', 'images', true) on conflict (id) do nothing;
drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects for insert with check (bucket_id = 'images' and public.is_admin());

create table if not exists public.jobs (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  requirements text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.subscribers (
  id bigint generated always as identity primary key,
  email text not null unique check (char_length(email) <= 200),
  created_at timestamptz not null default now()
);

alter table public.jobs enable row level security;
alter table public.subscribers enable row level security;

drop policy if exists "read jobs" on public.jobs;
create policy "read jobs" on public.jobs for select using (true);
drop policy if exists "admin jobs" on public.jobs;
create policy "admin jobs" on public.jobs for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "subscribe" on public.subscribers;
create policy "subscribe" on public.subscribers for insert with check (true);
drop policy if exists "admin read subscribers" on public.subscribers;
create policy "admin read subscribers" on public.subscribers for select using (public.is_admin());
drop policy if exists "admin delete subscribers" on public.subscribers;
create policy "admin delete subscribers" on public.subscribers for delete using (public.is_admin());

create table if not exists public.settings (id bigint generated always as identity primary key, key text not null unique, value text not null default '');
create table if not exists public.faqs (id bigint generated always as identity primary key, title text not null, answer text not null default '', sort int not null default 0);
alter table public.settings enable row level security;
alter table public.faqs enable row level security;
drop policy if exists "read settings" on public.settings;
create policy "read settings" on public.settings for select using (true);
drop policy if exists "admin settings" on public.settings;
create policy "admin settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "read faqs" on public.faqs;
create policy "read faqs" on public.faqs for select using (true);
drop policy if exists "admin faqs" on public.faqs;
create policy "admin faqs" on public.faqs for all using (public.is_admin()) with check (public.is_admin());

insert into public.settings (key, value) values
  ('email', 'sales@goldenanvilco.com'),
  ('phone', '+1 (732) 498-0299'),
  ('mailing', '10 Green Street Unit 4-262, Woodbridge, NJ 07095'),
  ('factory', '1705 Johnson Industrial Dr, Excelsior Springs, MO 64024'),
  ('linkedin', 'https://www.linkedin.com/company/golden-anvil-llc'),
  ('hero_line1', 'Your electrification'),
  ('hero_line2', 'partner.'),
  ('hero_text', 'UL 891 switchboards, medium voltage switchgear and busways, with custom utility metering and short lead times.')
on conflict (key) do nothing;

insert into public.faqs (title, answer, sort)
select * from (values
  ('What does Golden Anvil manufacture?', 'Power distribution equipment, including UL 891 switchboards, UL 1558 switchgear, medium voltage switchgear and busways. We also supply transformers and generators.', 1),
  ('What are the current lead times?', 'Busways from 6 weeks, dry type transformers 12 weeks, UL 891 switchboards 14 weeks, medium voltage switchgear about 22 weeks. Contact sales to confirm for your project.', 2),
  ('Which standards do you comply with?', 'UL, ANSI, IEEE and CSA standards.', 3),
  ('Do you offer custom utility metering?', 'Yes, for major utilities in the USA and Canada, in both low and medium voltage.', 4),
  ('Where do you manufacture?', 'Excelsior Springs, Missouri and Chennai, India. The main office is in Woodbridge, New Jersey.', 5),
  ('Which industries do you serve?', 'Data centers, cold storage, EV and microchip plants, manufacturing, commercial, renewable energy and utilities.', 6),
  ('How do I request a quote?', 'Send us a message from the Contact page or email sales@goldenanvilco.com.', 7)
) v where not exists (select 1 from public.faqs);

insert into public.products (title, description, image_url, sort)
select * from (values
('Transformers', 'Dry type, pad mounted and power transformers. Lead times 12–38 weeks.', 'https://goldenanvilco.com/wp-content/uploads/2025/06/5000kVA-2-1.png', 1),
  ('LV switchgear', 'UL 891, UL 1558, ATS/MTS and MCC. Lead times 14–22 weeks.', 'https://goldenanvilco.com/wp-content/uploads/2025/06/LOW-VOLTAGE-.png', 2),
  ('MV switchgear', 'LIS, metal enclosed, metal clad and utility metering. 22–34 weeks.', 'https://goldenanvilco.com/wp-content/uploads/2025/06/MEDIUM-VOLTAGE-2.png', 3),
  ('Generators', 'Diesel up to 3300KW and natural gas. Lead times 28–30 weeks.', 'https://goldenanvilco.com/wp-content/uploads/2024/09/Generator.png', 4),
  ('Busways', 'Seg/non-seg and MV busways. Lead times 6–18 weeks.', 'https://goldenanvilco.com/wp-content/uploads/2024/09/BUSWAY-e1726117606173.png', 5)
) v where not exists (select 1 from public.products);

-- permissions (RLS policies above still decide who can do what)
grant usage on schema public to anon, authenticated;
grant all on public.products, public.news, public.jobs, public.inquiries,
  public.subscribers, public.settings, public.faqs to anon, authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- admin login: admin@email.com / admin123 (change before going live)
create extension if not exists pgcrypto with schema extensions;
delete from auth.users where email = 'admin@email.com';

with u as (
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new)
  values ('00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
    'admin@email.com', extensions.crypt('admin123', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '')
  returning id, email
), i as (
  insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at)
  select gen_random_uuid(), id, id::text, 'email',
    jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true), now(), now()
  from u
)
insert into public.admins (user_id) select id from u;

select u.email, 'admin ready' as status from auth.users u join public.admins a on a.user_id = u.id;

drop table if exists public.clients, public.page_views;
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
