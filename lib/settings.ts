import { supabase } from "@/lib/supabase";
import { EMAIL, PHONE, MAILING, FACTORY, LINKEDIN } from "@/lib/data";

export const DEFAULTS = {
  email: EMAIL, phone: PHONE, mailing: MAILING, factory: FACTORY, linkedin: LINKEDIN, popup_image: "",
  hero_line1: "Your electrification", hero_line2: "partner.",
  hero_text: "UL 891 switchboards, medium voltage switchgear and busways, with custom utility metering and short lead times.",
};
export type Site = typeof DEFAULTS;
export const tel = (p: string) => "tel:" + p.replace(/[^+\d]/g, "");

export async function getSettings(): Promise<Site> {
  const { data } = supabase ? await supabase.from("settings").select("key,value") : { data: null };
  return { ...DEFAULTS, ...Object.fromEntries((data ?? []).map((r) => [r.key, r.value])) };
}
