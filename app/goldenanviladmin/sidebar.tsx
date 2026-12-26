"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { LOGO } from "@/lib/data";
import { Boxes, Briefcase, Building2, LayoutDashboard, HelpCircle, LogOut, Mail, Menu, Newspaper, Settings, Users, X } from "lucide-react";

const ICONS: Record<string, any> = { dashboard: LayoutDashboard, clients: Building2, settings: Settings, faqs: HelpCircle, products: Boxes, news: Newspaper, jobs: Briefcase, inquiries: Mail, subscribers: Users };

type Props = { tabs: string[]; active: string; onSelect: (t: string) => void; onLogout: () => void };

export default function Sidebar({ tabs, active, onSelect, onLogout }: Props) {
  const [hover, setHover] = useState(false); // desktop: expands on hover
  const [menu, setMenu] = useState(false); // mobile drawer
  return (
    <>
      <button className="adm-burger" aria-label="Menu" onClick={() => setMenu(true)}><Menu size={20} /></button>
      <motion.aside className={`adm-side ${menu ? "show" : ""} ${hover || menu ? "wide" : ""}`}
        animate={{ width: hover || menu ? 240 : 64 }} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        {menu && <button aria-label="Close" onClick={() => setMenu(false)}><X size={20} /></button>}
        <div className="adm-logo"><img src={LOGO} alt="Golden Anvil" /><span>Golden Anvil</span></div>
        {tabs.map((t) => {
          const Icon = ICONS[t];
          return (
            <button key={t} className={t === active ? "on" : ""} title={t} onClick={() => { onSelect(t); setMenu(false); }}>
              <Icon size={20} /><span>{t}</span>
            </button>
          );
        })}
        <button className="out" onClick={onLogout}><LogOut size={20} /><span>Logout</span></button>
      </motion.aside>
    </>
  );
}
