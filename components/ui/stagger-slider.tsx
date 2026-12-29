"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PRODUCTS } from "@/lib/data";

export default function StaggerSlider() {
  const [start, setStart] = useState(0);
  const len = PRODUCTS.length;
  const move = (n: number) => setStart((s) => (s + n + len) % len);
  const mid = Math.floor(len / 2);

  return (
    <div className="stg">
      {PRODUCTS.map((p, index) => {
        const pos = ((index - start + len) % len) - mid;
        return (
          <article key={p.name} onClick={() => move(pos)} className={pos === 0 ? "on" : Math.abs(pos) > 1 ? "far" : ""}
            style={{ zIndex: 10 - Math.abs(pos), transform: `translate(-50%,-50%) translateX(calc(var(--s) * ${pos / 1.5})) translateY(${pos === 0 ? -40 : pos % 2 ? 15 : -15}px) rotate(${pos === 0 ? 0 : pos % 2 ? 2.5 : -2.5}deg)` }}>
            <img src={p.img} alt="" />
            <h3>{p.name}</h3>
            <p>{p.items.map(([n, t]) => `${n}: ${t}`).slice(0, 2).join(" · ")}</p>
          </article>
        );
      })}
      <div className="stg-nav">
        <button type="button" onClick={() => move(-1)} aria-label="Previous"><ChevronLeft /></button>
        <button type="button" onClick={() => move(1)} aria-label="Next"><ChevronRight /></button>
      </div>
    </div>
  );
}
