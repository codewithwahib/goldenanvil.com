import { supabase } from "@/lib/supabase";
import { getSettings } from "@/lib/settings";
import { PRODUCTS } from "@/lib/data";
import { FAQ } from "@/lib/faq";

// chat bot ko website ki maloomat yahan se milti hai (admin mai jo badlein ge, bot ko bhi pata chalega)
let cache = { text: "", at: 0 };

async function rows(table: string, columns: string): Promise<any[] | null> {
  if (!supabase) return null;
  const { data } = await supabase.from(table).select(columns).limit(30);
  return data;
}

export async function getKnowledge() {
  if (cache.text && Date.now() - cache.at < 5 * 60_000) return cache.text;
  const [s, products, faqs, jobs, news] = await Promise.all([
    getSettings(),
    rows("products", "title,description"),
    rows("faqs", "title,answer"),
    rows("jobs", "title,description,requirements"),
    rows("news", "title,body"),
  ]);
  const text = [
    "COMPANY: Golden Anvil Co, power distribution equipment.",
    `CONTACT: email ${s.email}, phone ${s.phone}. Mailing: ${s.mailing}. Factory: ${s.factory}. LinkedIn: ${s.linkedin}`,
    "PAGES: Products (/products), News (/news), Downloads of articles (/downloads), Careers (/careers), Contact and quotes (/contact-us).",
    "PRODUCTS:",
    ...(products?.length
      ? products.map((p) => `- ${p.title}: ${p.description}`)
      : PRODUCTS.map((p) => `- ${p.name}: ${p.items.map(([n, t]) => `${n} (lead time ${t})`).join(", ")}`)),
    "FAQ:",
    ...(faqs ? faqs.map((f) => [f.title, f.answer]) : FAQ).map(([q, a]) => `Q: ${q}\nA: ${a}`),
    "OPEN JOBS:",
    ...(jobs?.length ? jobs.map((j) => `- ${j.title}: ${j.description} Requirements: ${j.requirements}`) : ["No openings right now."]),
    "NEWS:",
    ...(news ?? []).map((n) => `- ${n.title}: ${n.body}`),
  ].join("\n").slice(0, 30_000);
  cache = { text, at: Date.now() };
  return text;
}
