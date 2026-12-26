import { ChevronDown } from "lucide-react";
import { supabase } from "@/lib/supabase";

const FAQ = [
  ["What does Golden Anvil manufacture?", "Power distribution equipment, including UL 891 switchboards, UL 1558 switchgear, medium voltage switchgear and busways. We also supply transformers and generators."],
  ["What are the current lead times?", "Busways from 6 weeks, dry type transformers 12 weeks, UL 891 switchboards 14 weeks, medium voltage switchgear about 22 weeks. Contact sales to confirm for your project."],
  ["Which standards do you comply with?", "UL, ANSI, IEEE and CSA standards."],
  ["Do you offer custom utility metering?", "Yes, for major utilities in the USA and Canada, in both low and medium voltage."],
  ["Where do you manufacture?", "Excelsior Springs, Missouri and Chennai, India. The main office is in Woodbridge, New Jersey."],
  ["Which industries do you serve?", "Data centers, cold storage, EV and microchip plants, manufacturing, commercial, renewable energy and utilities."],
  ["How do I request a quote?", "Send us a message from the Contact page or email sales@goldenanvilco.com."],
];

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
            <summary>{q}<span><ChevronDown size={18} /></span></summary>
            <div><p>{a}</p></div>
          </details>
        ))}
      </div>
    </section>
  );
}
