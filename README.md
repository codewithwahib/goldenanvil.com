# Golden Anvil
1. Copy `.env.local.example` to `.env.local` and add your Supabase URL and anon key.
2. Run `supabase/setup.sql` in the Supabase SQL Editor (it DELETES the old site tables first).
3. `npm install && npm run dev`, then open http://localhost:3000/goldenanviladmin
4. Login: admin@email.com / admin123
"# goldenanvil.com" 

## Job applications
Run `supabase/careers.sql` once in the Supabase SQL Editor. Do not run `setup.sql` again on a live site: it deletes data.

## Downloads page
Run `supabase/downloads.sql` once in the Supabase SQL Editor, then add files in the admin Downloads tab.

## AI chat bot (Google Gemini free tier)
Add to `.env.local` (and to your hosting environment variables), then restart:

    GEMINI_API_KEY=your-key-here

Get a free key from https://aistudio.google.com. Never prefix it with NEXT_PUBLIC_.
On the free tier Google may use chat messages to improve its products.
