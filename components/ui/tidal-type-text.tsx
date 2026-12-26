"use client";

import * as React from "react";
import styles from "./tidal-type-text-utils/tidal-type-text.module.css";

export type TidalTypeTextProps = React.HTMLAttributes<HTMLElement> & { accent?: string; as?: React.ElementType; radius?: number; strength?: number; text: string };

export function TidalTypeText({ accent = "currentColor", as: Component = "p", className = "", onPointerLeave, onPointerMove, radius = 190, strength = 14, style, text, ...props }: TidalTypeTextProps) {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const glyphs = React.useRef<Array<HTMLSpanElement | null>>([]);
  const frame = React.useRef<number | undefined>(undefined);
  const pointer = React.useRef({ x: 0, y: 0 });
  const reduced = React.useRef(false);
  const safeRadius = Math.min(Math.max(radius, 90), 360);
  const safeStrength = Math.min(Math.max(strength, 0), 24);

  const set = (g: HTMLSpanElement, x: number, y: number, scale: number, rotate: number) => {
    g.style.setProperty("--tidal-x", `${x}px`);
    g.style.setProperty("--tidal-y", `${y}px`);
    g.style.setProperty("--tidal-scale", `${scale}`);
    g.style.setProperty("--tidal-rotate", `${rotate}deg`);
  };

  const reset = React.useCallback(() => {
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = undefined;
    rootRef.current?.removeAttribute("data-active");
    glyphs.current.forEach((g) => g && set(g, 0, 0, 1, 0));
  }, []);

  const update = () => {
    frame.current = undefined;
    const root = rootRef.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    const { x, y } = pointer.current;
    root.setAttribute("data-active", "true");
    root.style.setProperty("--tidal-lens-x", `${x - box.left}px`);
    root.style.setProperty("--tidal-lens-y", `${y - box.top}px`);
    glyphs.current.forEach((g) => {
      if (!g) return;
      const b = g.getBoundingClientRect();
      const dx = b.left + b.width / 2 - x;
      const dy = b.top + b.height / 2 - y;
      const d = Math.max(Math.hypot(dx, dy), 1);
      const influence = Math.max(0, 1 - d / safeRadius) ** 2;
      const push = influence * safeStrength;
      set(g, (dx / d) * push, (dy / d) * push * 0.62, 1 + influence * 0.055, (dx / safeRadius) * influence * 4.5);
    });
  };

  React.useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    return reset;
  }, [reset]);

  return (
    <Component
      ref={rootRef}
      aria-label={text}
      className={`${styles.root} ${className}`}
      style={{ ...style, "--tidal-accent": accent } as React.CSSProperties}
      onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
        if (!reduced.current && e.pointerType !== "touch") {
          pointer.current = { x: e.clientX, y: e.clientY };
          if (frame.current === undefined) frame.current = requestAnimationFrame(update);
        }
        onPointerMove?.(e);
      }}
      onPointerLeave={(e: React.PointerEvent<HTMLElement>) => { reset(); onPointerLeave?.(e); }}
      {...props}
    >
      <span className={styles.lens} aria-hidden="true" />
      <span className={styles.copy} aria-hidden="true">
        {Array.from(text).map((c, i) =>
          /\s/.test(c) ? (
            <span key={i} className={styles.space}>{c}</span>
          ) : (
            <span key={i} ref={(n) => { glyphs.current[i] = n; }} className={styles.glyph}>{c}</span>
          ),
        )}
      </span>
    </Component>
  );
}

export default TidalTypeText;
