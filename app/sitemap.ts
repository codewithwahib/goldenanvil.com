import { SITE_URL } from "@/lib/seo";

export default function sitemap() {
  return ["", "/products", "/downloads", "/news", "/careers", "/contact-us"].map((p) => ({ url: SITE_URL + p }));
}
