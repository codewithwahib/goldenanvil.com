"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ITEMS = [
  { tag: "Lead times", quote: "Seg and non-seg busways in about 6 weeks.", who: "Busways", role: "MV busways: 12–18 weeks" },
  { tag: "Manufacturing", quote: "Two 30,000 sq. ft. facilities, in Missouri and Chennai.", who: "Golden Anvil", role: "Power distribution equipment" },
  { tag: "Team", quote: "128 skilled professionals, from design to assembly.", who: "Our people", role: "Engineering and production" },
];

export default function NewsSpotlight() {
  const [i, setI] = useState(0);
  const move = (n: number) => setI((v) => (v + n + ITEMS.length) % ITEMS.length);
  useEffect(() => { const t = setTimeout(() => move(1), 6000); return () => clearTimeout(t); }, [i]);
  const item = ITEMS[i];

  return (
    <div className="spot">
      <span className="spot-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
      <div className="spot-side">
        <span>Highlights</span>
        <i><b style={{ height: `${((i + 1) / ITEMS.length) * 100}%` }} /></i>
      </div>
      <div className="spot-main">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <small>{item.tag}</small>
            <blockquote>
              {item.quote.split(" ").map((w, k) => (
                <motion.span key={k} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: k * 0.05 }}>{w}</motion.span>
              ))}
            </blockquote>
            <strong>{item.who}</strong>
            <p>{item.role}</p>
          </motion.div>
        </AnimatePresence>
        <div className="spot-nav">
          <button type="button" onClick={() => move(-1)} aria-label="Previous"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => move(1)} aria-label="Next"><ChevronRight size={18} /></button>
        </div>
      </div>
    </div>
  );
}
