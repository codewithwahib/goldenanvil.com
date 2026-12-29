"use client";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import "./inquiry-modal.css";

export default function InquiryModal({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<"write" | "sending" | "sent">("write");
  const [error, setError] = useState("");

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [onClose]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setState("sending");
    setError("");
    const res = supabase ? await supabase.from("inquiries").insert({ name: d.name, company: d.company, product: d.product, phone: d.phone, email: d.email, subject: d.subject, message: d.message }) : null;
    if (!res || res.error) {
      setError("Inquiry not sent. Please try again.");
      return setState("write");
    }
    setState("sent");
  }

  // portal: hero scaled hai, is liye popup body mai render hota hai
  return createPortal(
    <div className="inq" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="inq-box" role="dialog" aria-modal="true" aria-label="Send an inquiry">
        <button type="button" className="inq-x" aria-label="Close" onClick={onClose}><X size={18} /></button>
        {state === "sent" ? (
          <div className="inq-head">
            <CheckCircle2 size={32} />
            <h2>Inquiry received</h2>
            <p>We will get back to you soon.</p>
          </div>
        ) : (
          <>
            <div className="inq-head">
              <h2>Send an inquiry</h2>
              <p>Tell us what equipment you need.</p>
            </div>
            <form onSubmit={send}>
              <label><span>Name <b className="req">*</b></span><input name="name" placeholder="Full name" required maxLength={200} autoFocus /></label>
              <label><span>Company <b className="req">*</b></span><input name="company" placeholder="Company name" required maxLength={200} /></label>
              <label><span>Product <b className="req">*</b></span><input name="product" placeholder="Product you need" required maxLength={200} /></label>
              <label><span>Phone <b className="req">*</b></span><input name="phone" type="tel" placeholder="Phone number" required maxLength={50} /></label>
              <label><span>Email <b className="req">*</b></span><input name="email" type="email" placeholder="you@company.com" required maxLength={200} /></label>
              <label><span>Subject <b className="req">*</b></span><input name="subject" placeholder="Subject" required maxLength={200} /></label>
              <label><span>Message <b className="req">*</b></span><textarea name="message" rows={4} placeholder="How can we help?" required maxLength={5000} /></label>
              {error && <p role="alert">{error}</p>}
              <button className="btn dark" disabled={state === "sending"}>Send inquiry <ArrowRight size={16} /></button>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
