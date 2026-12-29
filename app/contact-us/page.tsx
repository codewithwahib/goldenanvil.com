import { page } from "@/lib/seo";
import { Linkedin, Mail, MapPin, Phone } from "lucide-react";
import Globe from "@/components/ui/globe";
import PaperPlane from "@/components/ui/paper-plane";
import { TidalTypeText } from "@/components/ui/tidal-type-text";
import { getSettings, tel } from "@/lib/settings";

export const metadata = page("Contact Us", "Contact Golden Anvil Co in Excelsior Springs, MO about your electrification project.", "/contact-us");

const maps = (q: string) => "https://www.google.com/maps?q=" + encodeURIComponent(q);
export default async function Contact() {
  const s = await getSettings();
  const LINKS = [
  { Icon: Mail, label: s.email, href: "mailto:" + s.email },
  { Icon: Phone, label: s.phone, href: tel(s.phone) },
  { Icon: Linkedin, label: "Follow us on LinkedIn", href: s.linkedin },
  { Icon: MapPin, label: "Mailing: " + s.mailing, href: maps(s.mailing) },
  { Icon: MapPin, label: "Factory: " + s.factory, href: maps(s.factory) },
];
  return (
    <main className="wrap page cg">
      <div className="cg-head">
        <TidalTypeText as="h1" text="Contact us" strength={14} className="products-title" />
        <p>Tell us about your project and let us know how we can help.</p>
      </div>
      <div className="cg-grid">
        <div>
          <h3>Get in touch</h3>
          <p className="cg-note">Reach out via any channel below.</p>
          <div className="cg-links">
            {LINKS.map(({ Icon, label, href }) => (
              <a key={label} href={href}><span><Icon size={15} /></span>{label}</a>
            ))}
          </div>
          <div className="cg-globe"><Globe /></div>
        </div>
        <PaperPlane />
      </div>
    </main>
  );
}
