"use client";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LogoScroll() {
  const view = useRef<HTMLDivElement>(null);
  const [clients, setClients] = useState<{ id: number; title: string; image_url: string }[]>([]);
  useEffect(() => {
    supabase?.from("clients").select("id,title,image_url").order("sort").then(({ data }) => setClients(data ?? []));
  }, []);
  useEffect(() => {
    const id = setInterval(() => {
      const el = view.current!;
      const step = (el.firstElementChild as HTMLElement).offsetWidth + 16;
      const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      el.scrollTo({ left: end ? 0 : el.scrollLeft + step, behavior: "smooth" });
    }, 1500);
    return () => clearInterval(id);
  }, []);
  return (
    <section className="wrap clients">
      <h2>Powering your infrastructure with Golden Anvil</h2>
      <div ref={view} className="clients-view">
        {clients.length
          ? clients.map((c) => <div key={c.id}>{c.image_url ? <img src={c.image_url} alt={c.title} /> : c.title}</div>)
          : Array.from({ length: 15 }, (_, i) => <div key={i}>Client {i + 1}</div>)}
      </div>
    </section>
  );
}
