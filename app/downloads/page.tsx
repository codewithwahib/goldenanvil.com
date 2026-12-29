import { page } from "@/lib/seo";
import { TidalTypeText } from "@/components/ui/tidal-type-text";
import DownloadCarousel from "@/components/ui/download-carousel";
import { supabase } from "@/lib/supabase";

export const metadata = page("Product Datasheets & Downloads", "Download Golden Anvil Co datasheets and brochures for switchboards, transformers and more.", "/downloads");
export const dynamic = "force-dynamic";

export default async function Downloads() {
  const { data } = supabase ? await supabase.from("downloads").select("id,title,description,file_url").order("sort") : { data: null };

  return (
    <main className="wrap page">
      <TidalTypeText as="h1" text="Downloads" strength={14} className="products-title" />
      {data?.length ? <DownloadCarousel items={data} /> : <p className="jobs-note" style={{ textAlign: "center" }}>No downloads yet.</p>}
    </main>
  );
}
