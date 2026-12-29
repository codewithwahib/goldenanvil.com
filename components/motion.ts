"use client";
import { useEffect } from "react";

// scroll par sections/cards neeche se fade hokar aate hain
const TARGETS = "main:not(.adm,.adm-login) > *, main h2, .pcard, footer > div > div:not(.wm) > *";

export function useReveal(path: string) {
  useEffect(() => {
    if (path.startsWith("/goldenanviladmin") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new WeakSet<Element>();
    const running: Animation[] = [];
    const io = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((e, i) => {
        io.unobserve(e.target);
        running.push(e.target.animate(
          [{ opacity: 0, translate: "0 32px", filter: "blur(6px)" }, { opacity: 1, translate: "0 0", filter: "blur(0)" }],
          { duration: 700, delay: Math.min(i, 5) * 90, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
        ));
      });
    }, { rootMargin: "0px 0px -40px" });
    const scan = () => document.querySelectorAll(TARGETS).forEach((el) => {
      if (!seen.has(el)) { seen.add(el); io.observe(el); }
    });
    scan();
    // Supabase se baad mein aane wala content bhi animate ho
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); running.forEach((a) => a.cancel()); };
  }, [path]);
}
