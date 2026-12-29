import LogoScroll from "@/components/ui/logo-scroll";
import Faq from "@/components/ui/faq";
import HowItWorks from "@/components/how-it-works";
import Hero from "@/components/Hero";
import EntryPointCta from "@/components/ui/entry-point-cta";
import { getSettings } from "@/lib/settings";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const s = await getSettings();
  return (
    <main>
      <Hero />
      <LogoScroll />
      <EntryPointCta
        theme="paper"
        href="/contact-us"
        eyebrow="Golden Anvil Co"
        headline="Have a project? Let’s talk."
        details={[s.email, s.phone, "Excelsior Springs, MO"]}
      />
      <HowItWorks />
      <Faq />
    </main>
  );
}
