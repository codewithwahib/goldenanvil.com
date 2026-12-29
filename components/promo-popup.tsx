"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import "./promo-popup.css";

// har visitor ko aik image aik dafa dikhti hai; admin nayi image lagaye to dobara dikhegi
export default function PromoPopup({ image }: { image: string }) {
  const isAdmin = usePathname().startsWith("/goldenanviladmin");
  const [open, setOpen] = useState(false);

  const id = `${image.length}:${image.slice(-80)}`; // poori image store nahi karte

  useEffect(() => {
    if (!image || isAdmin) return;
    try { if (localStorage.getItem("ga-popup") === id) return; } catch {}
    const img = new Image();
    img.onload = () => setOpen(true);
    img.src = image;
    return () => { img.onload = null; };
  }, [image, id, isAdmin]);

  const close = () => {
    try { localStorage.setItem("ga-popup", id); } catch {}
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  if (!open || isAdmin) return null;
  return (
    <div className="promo" role="dialog" aria-modal="true" aria-label="Announcement" onClick={close}>
      <div className="promo-box" onClick={(e) => e.stopPropagation()}>
        <img src={image} alt="Announcement" />
        <button type="button" aria-label="Close" onClick={close}><X size={20} /></button>
      </div>
    </div>
  );
}
