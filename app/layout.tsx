const Inter = (_: any) => ({ variable: "" }), Newsreader = Inter;
import { Header, Footer } from "@/components/Chrome";
import { getSettings } from "@/lib/settings";
import { SiteProvider } from "@/lib/site";
import Track from "@/components/track";
import ChatBot from "@/components/chatbot";
import PromoPopup from "@/components/promo-popup";
import "./globals.css";
import { SITE_URL } from "@/lib/seo";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

const sans = Inter({ subsets: ["latin"], variable: "--sans" });
const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--serif" });
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Golden Anvil Co | Transformers, Switchgear, Generators & Busways", template: "%s | Golden Anvil Co" },
  description: "Golden Anvil Co is your electrification partner for transformers, switchgear, generators and busways.",
  openGraph: { siteName: "Golden Anvil Co", type: "website", images: ["/hero/main.png"] },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const site = await getSettings();
  // har visitor ki apni theme cookie mai; default light
  const theme = (await cookies()).get("theme")?.value === "dark" ? "dark" : "light";
  return (
    <html data-theme={theme} lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&family=Roboto:ital,wght@0,100..900;1,100..900&family=JetBrains+Mono:wght@400;500;600&display=swap" />
      </head>
      <body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "Golden Anvil Co", url: SITE_URL, email: site.email, telephone: site.phone, address: { "@type": "PostalAddress", addressLocality: "Excelsior Springs", addressRegion: "MO", addressCountry: "US" } }).replace(/</g, "\\u003c") }} /><SiteProvider value={site}><Track /><Header />{children}<Footer /><ChatBot /><PromoPopup image={site.popup_image} /></SiteProvider></body>
    </html>
  );
}
