// apna asal domain yahan likhein
export const SITE_URL = "https://goldenanvilcom.vercel.app";

export const page = (title: string, description: string, path: string) => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title: `${title} | Golden Anvil Co`, description, url: path, siteName: "Golden Anvil Co", type: "website" as const, images: ["/hero/main.png"] },
});
