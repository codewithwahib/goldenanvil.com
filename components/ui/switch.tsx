"use client";

import { FiMoon, FiSun } from "react-icons/fi";
import "./switch.css";

export default function Switch() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  }

  return (
    <button type="button" onClick={toggle} className="toggle" aria-label="Switch theme">
      <FiSun size={13} />
      <FiMoon size={13} />
      <span className="knob" />
    </button>
  );
}
