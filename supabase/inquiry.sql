-- Supabase SQL Editor mai aik dafa run karein (purana data safe rahega)
alter table public.inquiries
  add column if not exists company text check (char_length(company) <= 200),
  add column if not exists product text check (char_length(product) <= 200),
  add column if not exists phone text check (char_length(phone) <= 50),
  add column if not exists subject text check (char_length(subject) <= 200);
notify pgrst, 'reload schema';
