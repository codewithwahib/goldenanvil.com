"use client";
import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import gsap from "gsap";
import { X } from "lucide-react";
import { CustomEase } from "gsap/CustomEase";
import "./side-menu.css";

const SHAPES = [
  <>{[[80,120,40],[300,80,60],[200,300,80],[350,280,30]].map(([x,y,r]) => <circle key={x} className="el" cx={x} cy={y} r={r} fill="currentColor" />)}</>,
  <>{[200,280].map((y) => <path key={y} className="el" d={`M0 ${y} Q100 ${y-100} 200 ${y} T400 ${y}`} stroke="currentColor" strokeWidth="50" fill="none" />)}</>,
  <>{[50,150,250,350].flatMap((y) => [50,150,250,350].map((x) => <circle key={x+"-"+y} className="el" cx={x} cy={y} r="10" fill="currentColor" />))}</>,
  <>{["M100 100Q150 50 200 100T200 200Q150 250 100 200T100 100","M250 200Q300 150 350 200T350 300Q300 350 250 300T250 200"].map((d) => <path key={d} className="el" d={d} fill="currentColor" />)}</>,
  <>{[0,100,200].map((x) => <line key={x} className="el" x1={x} y1="0" x2="400" y2={400-x} stroke="currentColor" strokeWidth="25" />)}</>,
];

interface Props { open: boolean; onClose: () => void; links: string[][]; path: string; children: ReactNode }

export default function SideMenu({ open, onClose, links, path, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [shape, setShape] = useState(-1);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!root.current) return;
    gsap.registerPlugin(CustomEase);
    CustomEase.create("main", "0.65, 0.01, 0.05, 0.99");
    const q = gsap.utils.selector(root);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tl = gsap.timeline({ defaults: { ease: "main", duration: calm ? 0 : 0.6 } });
    if (open) {
      tl.set(root.current, { display: "block" })
        .fromTo(q(".sm-overlay"), { autoAlpha: 0 }, { autoAlpha: 1 })
        .fromTo(q(".sm-layer"), { xPercent: 101 }, { xPercent: 0, stagger: 0.12 }, "<")
        .fromTo(q(".sm-link span"), { yPercent: 140, rotate: 10 }, { yPercent: 0, rotate: 0, stagger: 0.05 }, "<+=0.3")
        .fromTo(q(".sm-fade"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, stagger: 0.05 }, "<+=0.1");
    } else {
      tl.to(q(".sm-layer"), { xPercent: 101, duration: calm ? 0 : 0.4 })
        .to(q(".sm-overlay"), { autoAlpha: 0 }, "<")
        .set(root.current, { display: "none" });
    }
    return () => { tl.kill(); };
  }, [open, mounted]);

  useEffect(() => {
    if (shape < 0 || !root.current) return;
    gsap.fromTo(root.current.querySelectorAll(".sm-shape.on .el"), { scale: 0.5, opacity: 0, transformOrigin: "center" }, { scale: 1, opacity: 1, stagger: 0.05, ease: "back.out(1.7)" });
  }, [shape]);

  if (!mounted) return null;
  return createPortal(
    <div ref={root} className="sm">
      <div className="sm-overlay" onClick={onClose} />
      <div className="sm-panel" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="sm-layer one" />
        <div className="sm-layer two" />
        <div className="sm-layer three">
          {SHAPES.map((s, i) => <svg key={i} className={`sm-shape ${shape === i ? "on" : ""}`} viewBox="0 0 400 400" aria-hidden="true">{s}</svg>)}
          <div className="sm-body">
            <button type="button" className="sm-close" onClick={onClose} aria-label="Close menu">
              <X size={26} />
            </button>
            <div className="sm-links">
              {links.map(([href, name], i) => (
                <Link key={href} href={href} className={`sm-link ${path === href ? "on" : ""}`} onClick={onClose} onPointerEnter={() => setShape(i)} onPointerLeave={() => setShape(-1)}>
                  <span>{name}</span>
                </Link>
              ))}
            </div>
            <div className="sm-fade sm-extra">{children}</div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
