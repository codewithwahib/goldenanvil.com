import { page } from "@/lib/seo";
import { TidalTypeText } from "@/components/ui/tidal-type-text";
import { ProductHighlightCard } from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/data";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata = page("Transformers, Switchgear, Generators & Busways", "Browse Golden Anvil Co electrical products: transformers, switchgear, generators and busways.", "/products");

// same order as PRODUCTS
const CARDS = [
  { title: "Transformers", text: "Dry type, pad mounted and power transformers. Lead times 12–38 weeks." },
  { title: "LV switchgear", text: "UL 891, UL 1558, ATS/MTS and MCC. Lead times 14–22 weeks." },
  { title: "MV switchgear", text: "LIS, metal enclosed, metal clad and utility metering. 22–34 weeks." },
  { title: "Generators", text: "Diesel up to 3300KW and natural gas. Lead times 28–30 weeks." },
  { title: "Busways", text: "Seg/non-seg and MV busways. Lead times 6–18 weeks." },
];

export default async function Products() {
  const { data } = supabase ? await supabase.from("products").select("*").order("sort") : { data: null };
  const items = data ?? CARDS.map((c, i) => ({ id: i, title: c.title, description: c.text, image_url: PRODUCTS[i].img }));

  return (
    <main className="wrap page">
      <TidalTypeText as="h1" text="Products" strength={14} className="products-title" />
      <div className="pgrid">
        {items.map((p) => (
          <ProductHighlightCard key={p.id} title={p.title} description={p.description}
            imageSrc={p.image_url} imageAlt={p.title} href="/contact-us" />
        ))}
      </div>
    </main>
  );
}
