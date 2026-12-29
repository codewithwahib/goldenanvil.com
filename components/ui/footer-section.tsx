"use client";

import * as React from "react";
import Link from "next/link";
import { Linkedin, Mail, Phone, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useSite } from "@/lib/site";
import { tel } from "@/lib/settings";
import WordmarkReveal from "@/components/ui/wordmark-reveal";

const link = "block no-underline hover:opacity-60";
const round = "grid h-10 w-10 place-items-center rounded-full border border-solid border-border hover:bg-foreground hover:text-background";

export function Footerdemo() {
  const { email: EMAIL, phone: PHONE, mailing: MAILING, factory: FACTORY, linkedin: LINKEDIN } = useSite();
  const [note, setNote] = React.useState("");

  async function subscribe(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email")).trim().toLowerCase();
    if (!supabase) {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Newsletter subscription")}&body=${encodeURIComponent("Please subscribe this email: " + email)}`;
      return;
    }
    const { error } = await supabase.from("subscribers").insert({ email });
    // 23505 = this email is already on the list
    if (error && error.code !== "23505") return setNote("Could not subscribe. Please try again.");
    form.reset();
    setNote("Thank you for subscribing.");
  }
  return (
    <footer className="border-0 border-t border-solid border-border bg-background text-foreground">
      <div className="mx-auto max-w-[1160px] px-5 py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="mb-4 text-lg font-semibold">Follow Us</h3>
            <div className="mb-6 flex gap-4">
              <a href={LINKEDIN} title="LinkedIn" aria-label="LinkedIn" className={round}><Linkedin size={16} /></a>
              <a href={"mailto:" + EMAIL} title="Email" aria-label="Email" className={round}><Mail size={16} /></a>
              <a href={tel(PHONE)} title="Phone" aria-label="Phone" className={round}><Phone size={16} /></a>
            </div>
            
          </div>
          <div>
            <h3 className="mb-4 text-lg font-semibold">Quick Links</h3>
            <nav className="space-y-2 text-sm">
              <Link href="/" className={link}>Home</Link>
              <Link href="/products" className={link}>Products</Link>
              <Link href="/news" className={link}>News</Link>
              <Link href="/downloads" className={link}>Downloads</Link>
              <Link href="/careers" className={link}>Careers</Link>
              <Link href="/contact-us" className={link}>Contact</Link>
            </nav>
          </div>
          <div>
            <h3 className="mb-4 text-lg font-semibold">Contact Us</h3>
            <address className="space-y-2 text-sm not-italic">
              <p>Mailing: {MAILING}</p>
              <p>Factory: {FACTORY}</p>
              <p>Phone: {PHONE}</p>
              <p>Email: {EMAIL}</p>
            </address>
          </div>
          <div>
            <h2 className="mb-4 text-3xl font-bold">Stay Connected</h2>
            <p className="mb-6 text-sm">Join our newsletter for the latest updates.</p>
            <form onSubmit={subscribe} className="relative">
              <input name="email" type="email" required aria-label="Email address" placeholder="Enter your email"
                className="h-10 w-full rounded-full border border-solid border-border bg-background pr-12 pl-4 text-sm text-foreground" />
              <button type="submit" aria-label="Subscribe" className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-full border-0 bg-foreground p-0 text-background">
                <Send size={15} />
              </button>
            </form>
            {note && <p role="status" className="mt-2 text-xs">{note}</p>}
          </div>
        </div>
        <WordmarkReveal text="Goldenanvil" />
        <div className="relative flex flex-wrap items-center justify-between gap-4 pt-8 text-sm">
          <p>© {new Date().getFullYear()} Golden Anvil. All rights reserved.</p>
          <p>Developed By: <strong>Muhammad Hassan Jaffer</strong></p>
        </div>
      </div>
    </footer>
  );
}
