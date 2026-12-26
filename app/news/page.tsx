import NewsSpotlight from "@/components/ui/news-spotlight";
import StaggerSlider from "@/components/ui/stagger-slider";
import { TidalTypeText } from "@/components/ui/tidal-type-text";
import { LINKEDIN } from "@/lib/data";
import { supabase } from "@/lib/supabase";

export const metadata = { title: "News | Golden Anvil Co" };
export const dynamic = "force-dynamic";

export default async function News() {
  const { data } = supabase ? await supabase.from("news").select("*").order("created_at", { ascending: false }) : { data: null };

  return (
    <main className="wrap page">
      <TidalTypeText as="h1" text="News" strength={14} className="products-title" />
      <NewsSpotlight />
      <StaggerSlider />
      {!data?.length && <p>Follow us on <a href={LINKEDIN}>LinkedIn</a>.</p>}
      {data?.map((n) => (
        <article key={n.id} className="news">
          <h2>{n.title}</h2>
          <small>{n.created_at.slice(0, 10)}</small>
          <p style={{ whiteSpace: "pre-line" }}>{n.body}</p>
        </article>
      ))}
    </main>
  );
}
