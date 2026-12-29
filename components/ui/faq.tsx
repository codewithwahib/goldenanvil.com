import { Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { FAQ } from "@/lib/faq";

export default async function Faq() {
  const { data } = supabase ? await supabase.from("faqs").select("title,answer").order("sort") : { data: null };
  const items = data ? data.map((f) => [f.title, f.answer]) : FAQ;
  return (
    <section className="wrap faq">
      <h2>Frequently asked questions</h2>
      <p>Answers about our equipment, lead times and ordering.</p>
      <div className="jobs">
        {items.map(([q, a]) => (
          <details key={q} name="faq">
            <summary>{q}<span><Plus size={18} /></span></summary>
            <div><p>{a}</p></div>
          </details>
        ))}
      </div>
    </section>
  );
}