"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Download, FileText } from "lucide-react";
import "./download-carousel.css";

export type DownloadItem = { id: number; title: string; description: string; file_url: string };

export default function DownloadCarousel({ items }: { items: DownloadItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  // aik card aagay / peechay; aakhir par pohanch kar shuru mai wapas
  const move = (dir: 1 | -1) => {
    const el = track.current!;
    const step = el.firstElementChild!.getBoundingClientRect().width + 16;
    const max = el.scrollWidth - el.clientWidth;
    if (dir === 1 && el.scrollLeft >= max - 5) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir === -1 && el.scrollLeft <= 5) el.scrollTo({ left: max, behavior: "smooth" });
    else el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="dl">
      <div className="dl-track" ref={track}>
        {items.map((item, i) => (
          <motion.article key={item.id} className="dl-card" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}>
            {/* hover par gol button phail kar "Download" dikhata hai */}
            <a href={`${item.file_url}?download=`} download className="dl-btn" aria-label={`Download ${item.title}`}>
              <span className="dl-btn-icon" aria-hidden><Download size={24} /></span>
              <span className="dl-btn-text" aria-hidden>Download</span>
            </a>
            <span className="dl-num">( {String(i + 1).padStart(3, "0")} )</span>
            <FileText size={48} strokeWidth={1.5} />
            <div className="dl-text">
              <h3>{item.title}</h3>
              {item.description && <p>{item.description}</p>}
            </div>
          </motion.article>
        ))}
      </div>
      {items.length > 1 && (
        <div className="dl-nav">
          <button type="button" onClick={() => move(-1)} aria-label="Previous"><ArrowLeft size={16} /></button>
          <button type="button" onClick={() => move(1)} aria-label="Next"><ArrowRight size={16} /></button>
        </div>
      )}
    </div>
  );
}
