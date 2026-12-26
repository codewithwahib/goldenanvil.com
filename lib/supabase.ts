import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// null until .env.local is filled in; the site then shows its built-in content
export const supabase = url && key ? createClient(url, key) : null;
