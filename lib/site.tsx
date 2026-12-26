"use client";
import { createContext, useContext } from "react";
import { DEFAULTS, type Site } from "@/lib/settings";

const Ctx = createContext<Site>(DEFAULTS);
export const useSite = () => useContext(Ctx);
export function SiteProvider({ value, children }: { value: Site; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
