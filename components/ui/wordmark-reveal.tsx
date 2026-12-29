"use client";

import { useEffect, useRef } from "react";
import "./wordmark-reveal.css";

// footer ka bara naam: letters neeche se uthte hain, phir reflection aati hai
export default function WordmarkReveal({ text }: { text: string }) {
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!, line = row.current!;
    // naam ko footer ki poori width mai fit karo
    const fit = () => {
      el.style.fontSize = "100px";
      el.style.fontSize = `${(100 * el.clientWidth) / line.scrollWidth}px`;
      // floor line letters ke bilkul neeche rahe
      const drop = line.getBoundingClientRect().bottom - base.current!.getBoundingClientRect().top;
      el.style.setProperty("--drop", `${Math.max(0, drop)}px`);
    };
    fit();
    document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [text]);

  const letters = [...text];

  return (
    <div ref={root} className="wm" role="img" aria-label={text}>
      <div ref={row} className="wm-row" aria-hidden>
        {letters.map((c, i) => (
          <span key={i} className="wm-letter" style={{ transitionDelay: `${300 + i * 70}ms` }}><span>{c}</span></span>
        ))}
        <span ref={base} className="wm-base" />
      </div>
      <div className="wm-floor" />
      <div className="wm-mirror" aria-hidden>
        <div>{letters.map((c, i) => <span key={i}>{c}</span>)}</div>
      </div>
    </div>
  );
}
