"use client";
import { useEffect, useState } from "react";
import "./switch.css";

export default function Switch() {
  const [dark, setDark] = useState(false);
  // page par jitne bhi toggle hain sab ek saath update hon
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.dataset.theme === "dark");
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => mo.disconnect();
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.cookie = `theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
  }

  return (
    <div className="toggle toggle-container">
      <input className="toggle-input" type="checkbox" checked={dark} onChange={toggle} aria-label="Dark mode" />
      <div className="toggle-handle-wrapper">
        <div className="toggle-handle">
          <div className="toggle-handle-knob" />
          <div className="toggle-handle-bar-wrapper"><div className="toggle-handle-bar" /></div>
        </div>
      </div>
      <div className="toggle-base"><div className="toggle-base-inside" /></div>
    </div>
  );
}
