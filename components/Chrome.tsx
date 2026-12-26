"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Switch from "@/components/ui/switch";
import { Footerdemo } from "@/components/ui/footer-section";
import { LOGO, EMAIL, PHONE, TEL, MAILING, FACTORY, LINKEDIN } from "@/lib/data";

export function Header() {
  const isAdmin = usePathname().startsWith("/goldenanviladmin");
  if (isAdmin) return null;
  return (
    <header>
      <Link href="/" className="logo"><img src={LOGO} alt="" />Golden Anvil</Link>
      <nav>
        <Link href="/">Home</Link>
        <Link href="/products">Products</Link>
        <Link href="/news">News</Link>
        <Link href="/careers">Careers</Link>
      </nav>
      <div className="actions">
        <Switch />
        <Link href="/contact-us" className="btn dark">Contact us</Link>
      </div>
    </header>
  );
}

export function Footer() {
  const isAdmin = usePathname().startsWith("/goldenanviladmin");
  if (isAdmin) return null;
  return <Footerdemo />;
}
