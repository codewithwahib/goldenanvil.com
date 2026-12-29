"use client";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/lib/site";
import InquiryModal from "@/components/inquiry-modal";

// first upload stays in the centre, the rest orbit it (files in public/hero)
const IMAGES = ["busway", "generator", "abb-1", "abb-2", "panel", "dry-type", "pad-mounted"].map((n) => `/hero/${n}.png`);
const P: any[] = IMAGES.map((img, i) => [i * (360 / IMAGES.length), 36, i % 2 ? 18 : -18, 130, "tile", img]);

function inner(k: string, d: any, W: number, H: number) {
  const size = `width:${W}px;height:${H}px`;
  if (k === "card") return `<div class="pn" style="${size}"><div class="ct"><i style="top:${H / 2 - 14}px"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 3 14h7l-1 8 10-12h-7z"/></svg></i><b style="top:${H / 2 - 20}px">${d[0]}</b><small style="top:${H / 2 + 5}px">${d[1]}</small></div></div>`;
  if (k === "tile") return `<div class="pn tile" style="${size};background-image:url('${d}')"></div>`;
  return `<div class="pn" style="${size}"></div>`;
}

// Types the headline letter by letter; the cursor follows the last letter.
function Typing({ L1, L2 }: { L1: string; L2: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const total = L1.length + L2.length;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(total); return; }
    // one letter every 90ms; 5s after the headline is complete, type it again
    const id = setTimeout(() => setN(n >= total ? 0 : n + 1), n >= total ? 5000 : 90);
    return () => clearTimeout(id);
  }, [n, L1, L2]);
  const cursor = <i className="cursor" />;
  return (
    <h1 aria-label={`${L1} ${L2}`}>
      <span aria-hidden>{L1.slice(0, n)}{n <= L1.length && cursor}</span>
      <em aria-hidden>{L2.slice(0, Math.max(0, n - L1.length))}{n > L1.length && cursor}</em>
    </h1>
  );
}

export default function Hero() {
  const site = useSite();
  const root = useRef<HTMLElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const [inquiry, setInquiry] = useState(false);
  const [slide, setSlide] = useState(0);
  const slides = ["/hero/main.png", ...IMAGES];
  // mobile: images aik aik kar ke badalti hain
  useEffect(() => {
    const id = setInterval(() => setSlide((n) => (n + 1) % (IMAGES.length + 1)), 2500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = root.current!, ring = spin.current!;
    const ro = new ResizeObserver(([e]) => el.style.setProperty("--s", String(e.contentRect.width / 1440)));
    ro.observe(el);
    const R = 339, rad = Math.PI / 180;
    ring.innerHTML = "";
    const panels = P.map(([phi, arc, y, H, kind, data]) => {
      const n = Math.ceil(arc / 3.4), d = arc / n, W = R * arc * rad, slice = W / n, chord = 2 * R * Math.sin((d * rad) / 2) + 1.2;
      const box = document.createElement("div");
      box.className = "pnl";
      box.innerHTML = Array.from({ length: n }, (_, i) => {
        const a = phi - arc / 2 + d * (i + 0.5);
        return `<div class="st" style="width:${chord}px;height:${H}px;left:${-chord / 2}px;top:${y - H / 2}px;transform:rotateY(${a}deg) translateZ(${R * Math.cos((d * rad) / 2)}px)"><div style="position:absolute;top:0;left:${-(i * slice) - (chord - slice) / 2}px">${inner(kind, data, W, H)}</div></div>`;
      }).join("");
      ring.appendChild(box);
      return { box, phi };
    });
    const place = (a: number) => {
      ring.style.transform = `rotateY(${a}deg)`;
      panels.forEach((p) => p.box.classList.toggle("bk", Math.cos((p.phi + a) * rad) < 0.02));
    };
    let raf = 0;
    const t0 = performance.now();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = (now: number) => { place(((now - t0) / 1000) * (360 / 46)); raf = requestAnimationFrame(tick); };
    place(0);
    if (!still) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return (
    <section ref={root} className="hero">
      <div className="stage">
        <Typing L1={site.hero_line1} L2={site.hero_line2} />
        <p className="sub">{site.hero_text}</p>
        <div className="cta">
          <button type="button" className="btn dark" onClick={() => setInquiry(true)}>Send an inquiry</button>
          <a className="btn" href="/products">View products</a>
        </div>
        <img key={slide} className="slide" src={slides[slide]} alt="Golden Anvil equipment" />
        <div className="scene"><div className="world">
          <img className="centre" src="/hero/main.png" alt="Golden Anvil transformer" />
          <div className="hring"><div className="orb"><div className="spin" ref={spin} /></div></div>
        </div></div>
        <div className="float l"><h4>Forging strength,<br />empowering progress.</h4><p>Custom solutions and in-stock equipment.</p></div>
        <div className="float r"><h4>Talk to our<br />sales team.</h4><p>{site.email}</p></div>
        <p className="corner bl">Data center, industrial<br />and commercial power.</p>
        <p className="corner br">Manufactured in<br />Excelsior Springs, MO.</p>
      </div>
      {inquiry && <InquiryModal onClose={() => setInquiry(false)} />}
    </section>
  );
}
