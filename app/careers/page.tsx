import { ChevronDown } from "lucide-react";
import { TidalTypeText } from "@/components/ui/tidal-type-text";
import { EMAIL } from "@/lib/data";
import { supabase } from "@/lib/supabase";

export const metadata = { title: "Careers | Golden Anvil" };
export const dynamic = "force-dynamic";

export default async function Careers() {
  const { data } = supabase ? await supabase.from("jobs").select("*").order("created_at", { ascending: false }) : { data: null };

  return (
    <main className="wrap page">
      <TidalTypeText as="h1" text="Careers" strength={14} className="products-title" />
      {!data?.length && <p className="jobs-note">No openings right now.</p>}
      {!!data?.length && (
        <div className="jobs">
          {data.map((job) => (
            <details key={job.id} name="job">
              <summary>{job.title}<span><ChevronDown size={18} /></span></summary>
              <div>
                <h3>Job description</h3>
                <p style={{ whiteSpace: "pre-line" }}>{job.description}</p>
                <h3>Requirements</h3>
                <p style={{ whiteSpace: "pre-line" }}>{job.requirements}</p>
                <a className="btn dark" href={`mailto:${EMAIL}?subject=${encodeURIComponent("Application: " + job.title)}`}>Apply now</a>
              </div>
            </details>
          ))}
        </div>
      )}
    </main>
  );
}
