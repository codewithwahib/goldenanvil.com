import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// null until .env.local is filled in; the site then shows its built-in content
// admin aur forms ke liye; detectSessionInUrl false taake user ka Google login admin session na bane
export const supabase = url && key ? createClient(url, key, { auth: { detectSessionInUrl: false } }) : null;

// website users ka login, admin session se bilkul alag
export const userAuth = url && key ? createClient(url, key, { auth: { storageKey: "ga-user" } }).auth : null;
