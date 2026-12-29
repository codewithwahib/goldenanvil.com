"use client";

import { FormEvent, useState } from "react";
import "./paper-plane.css";
import { supabase } from "@/lib/supabase";

// Light version of the Paper Plane letter: CSS folds the sheet and flies it away
export default function PaperPlane({ to = "Golden Anvil" }: { to?: string }) {
  const [phase, setPhase] = useState<"write" | "fly" | "sent">("write");

  const [error, setError] = useState("");

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setError("");
    setPhase("fly");
    const { error } = supabase
      ? await supabase.from("contacts").insert({ name: d.name, email: d.email, phone: d.phone, message: d.message })
      : { error: true };
    if (error) {
      setError("Message not sent. Please try again.");
      setPhase("write");
      return;
    }
    setTimeout(() => setPhase("sent"), 2000);
  }

  if (phase === "sent")
    return (
      <div className="pp pp-sent" role="status">
        <h2>Message sent</h2>
        <p>We will get back to you soon.</p>
        <button type="button" onClick={() => setPhase("write")}>Write another</button>
      </div>
    );

  return (
    <div className={`pp-wrap ${phase === "fly" ? "folding" : ""}`}>
      <form className="pp" onSubmit={send}>
        <small>TO · {to.toUpperCase()}</small>
        <h2>Send a message</h2>
        <label><span>Your name <b className="req">*</b></span><input name="name" placeholder="Full name" required /></label>
        <label><span>Email <b className="req">*</b></span><input name="email" type="email" placeholder="you@email.com" required /></label>
        <label><span>Phone number <b className="req">*</b></span><input name="phone" type="tel" placeholder="+1 555 000 0000" required /></label>
        <label><span>Message <b className="req">*</b></span><textarea name="message" placeholder="Type your message here" rows={4} required /></label>
        {error && <p role="alert">{error}</p>}
        <button disabled={phase === "fly"}>Fold &amp; send ➤</button>
      </form>
    </div>
  );
}
