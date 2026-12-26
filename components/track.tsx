"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Track() {
  const path = usePathname();
  useEffect(() => {
    if (!supabase || path.startsWith("/goldenanviladmin")) return;
    let visitor = "";
    try {
      visitor = localStorage.getItem("visitor") || crypto.randomUUID();
      localStorage.setItem("visitor", visitor);
    } catch {}
    supabase.from("page_views").insert({ path, visitor }).then();
  }, [path]);
  return null;
}
