"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BiUser } from "react-icons/bi";
import { AnimatePresence, motion } from "framer-motion";
import { Boxes, Briefcase, House, Mail, Newspaper, LogOut, X } from "lucide-react";

const ITEMS = [["/", "Home", House], ["/products", "Products", Boxes], ["/news", "News", Newspaper], ["/careers", "Careers", Briefcase], ["/contact-us", "Contact us", Mail]] as const;
const RADIUS = 170;

export default function CircleMenu({ name, path, onLogout }: { name: string; path: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const total = ITEMS.length + 1;

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("pointerdown", out);
    addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", out); removeEventListener("keydown", esc); };
  }, [open]);

  // button right kone mein hai, is liye items neeche se left tak quarter circle mein khulte hain
  const spot = (i: number) => {
    const a = Math.PI / 2 + (i / (total - 1)) * (Math.PI / 2);
    return {
      initial: false,
      animate: open ? { x: Math.cos(a) * RADIUS, y: Math.sin(a) * RADIUS, opacity: 1, scale: 1 } : { x: 0, y: 0, opacity: 0, scale: 0.4 },
      transition: { type: "spring" as const, stiffness: 300, damping: 28, delay: i * (open ? 0.03 : 0.05) },
      style: { pointerEvents: open ? ("auto" as const) : ("none" as const), visibility: undefined },
    };
  };

  return (
    <div className="cm me" ref={root}>
      {ITEMS.map(([href, label, Icon], i) => (
        <motion.div key={href} className="cm-item" {...spot(i)}>
          <Link href={href} className={path === href ? "on" : ""} aria-label={label} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}><Icon size={18} /></Link>
          <span>{label}</span>
        </motion.div>
      ))}
      <motion.div className="cm-item" {...spot(total - 1)}>
        <button type="button" aria-label="Logout" tabIndex={open ? 0 : -1} onClick={onLogout}><LogOut size={18} /></button>
        <span>Logout</span>
      </motion.div>
      <motion.button type="button" className="avatar cm-trigger" title={name} aria-label={"Account menu: " + name} aria-expanded={open} whileTap={{ scale: 0.9 }} onClick={() => setOpen(!open)}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={String(open)} initial={{ opacity: 0, filter: "blur(10px)", rotate: -90 }} animate={{ opacity: 1, filter: "blur(0px)", rotate: 0 }} exit={{ opacity: 0, filter: "blur(10px)" }} transition={{ duration: 0.2 }}>
            {open ? <X size={18} /> : <BiUser size={18} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
