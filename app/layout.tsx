import { Inter, Newsreader } from "next/font/google";
import { Header, Footer } from "@/components/Chrome";
import { getSettings } from "@/lib/settings";
import { SiteProvider } from "@/lib/site";
import Track from "@/components/track";
import "./globals.css";

export const dynamic = "force-dynamic";

const sans = Inter({ subsets: ["latin"], variable: "--sans" });
const serif = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--serif" });
export const metadata = { title: "Golden Anvil Co", description: "Your electrification partner: transformers, switchgear, generators and busways." };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const site = await getSettings();
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000;1,200..1000&family=Roboto:ital,wght@0,100..900;1,100..900&display=swap" />
        <script dangerouslySetInnerHTML={{ __html: `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"light"}catch(e){}` }} />
      </head>
      <body><SiteProvider value={site}><Track /><Header />{children}<Footer /></SiteProvider></body>
    </html>
  );
}
