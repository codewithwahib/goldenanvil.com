"use client";

import { PointerEvent, useEffect, useRef, useState } from "react";
import { geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";

export default function Globe() {
  const [countries, setCountries] = useState<any[]>([]);
  const [rot, setRot] = useState<[number, number]>([80, -25]);
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then((r) => r.json())
      .then((w) => setCountries((feature(w, w.objects.countries) as any).features))
      .catch(() => {}); // the outline of the globe still shows
  }, []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = requestAnimationFrame(function spin() {
      if (!drag.current) setRot(([x, y]) => [(x + 0.3) % 360, y]);
      raf = requestAnimationFrame(spin);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const path = geoPath(geoOrthographic().scale(198).translate([200, 200]).rotate(rot));

  function move(e: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    drag.current = { x: e.clientX, y: e.clientY };
    setRot(([x, y]) => [x + dx * 0.5, Math.max(-90, Math.min(90, y - dy * 0.5))]);
  }

  return (
    <svg viewBox="0 0 400 400" className="globe" role="img" aria-label="Rotating globe"
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
      <path d={path({ type: "Sphere" }) ?? ""} />
      {countries.map((c, i) => <path key={i} d={path(c) ?? ""} />)}
    </svg>
  );
}
