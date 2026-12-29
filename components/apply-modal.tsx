"use client";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, CheckCircle2, Upload, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import "./inquiry-modal.css";
import "./apply-modal.css";

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};
const ext = (f: File) => f.name.split(".").pop()!.toLowerCase();

export default function ApplyButton({ job }: { job: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn dark" onClick={() => setOpen(true)}>Apply now</button>
      {open && <ApplyModal job={job} onClose={() => setOpen(false)} />}
    </>
  );
}

function ApplyModal({ job, onClose }: { job: string; onClose: () => void }) {
  const [state, setState] = useState<"write" | "sending" | "sent">("write");
  const [cv, setCv] = useState<File>();
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    // box se bahar file gire to browser usay khol na de
    const stop = (e: DragEvent) => e.preventDefault();
    addEventListener("keydown", esc);
    addEventListener("dragover", stop);
    addEventListener("drop", stop);
    return () => { removeEventListener("keydown", esc); removeEventListener("dragover", stop); removeEventListener("drop", stop); };
  }, [onClose]);

  function pick(file?: File) {
    if (!file) return;
    if (!TYPES[ext(file)]) return setError("Please upload a PDF or Word file.");
    if (file.size > 5 * 1024 * 1024) return setError("The CV must be 5 MB or smaller.");
    setError("");
    setCv(file);
  }

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (!cv) return setError("Please upload your CV.");
    if (!supabase) return setError("Applications are not available right now.");
    setState("sending");
    setError("");
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext(cv)}`;
    const up = await supabase.storage.from("cvs").upload(path, cv, { contentType: TYPES[ext(cv)] });
    const res = up.error ? up : await supabase.from("applications").insert({ job, name: d.name, email: d.email, phone: d.phone, message: d.message, cv_path: path });
    if (res.error) {
      setError("Application not sent. Please try again.");
      return setState("write");
    }
    setState("sent");
  }

  return createPortal(
    <div className="inq" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="inq-box" role="dialog" aria-modal="true" aria-label={`Apply for ${job}`}>
        <button type="button" className="inq-x" aria-label="Close" onClick={onClose}><X size={18} /></button>
        {state === "sent" ? (
          <div className="inq-head">
            <CheckCircle2 size={32} />
            <h2>Application received</h2>
            <p>Thank you. We will contact you if your profile matches.</p>
          </div>
        ) : (
          <>
            <div className="inq-head">
              <h2>Apply now</h2>
              <p>{job}</p>
            </div>
            <form onSubmit={send}>
              <label><span>Name <b className="req">*</b></span><input name="name" placeholder="Full name" required maxLength={200} autoFocus /></label>
              <label><span>Phone <b className="req">*</b></span><input name="phone" type="tel" placeholder="Phone number" required maxLength={50} /></label>
              <label className="cv-full"><span>Email <b className="req">*</b></span><input name="email" type="email" placeholder="you@example.com" required maxLength={200} /></label>
              <label><span>Message</span><textarea name="message" rows={3} placeholder="Tell us about yourself" maxLength={5000} /></label>
              <label className={`cv-drop${over ? " over" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
                onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}>
                <Upload size={22} />
                <span>{cv ? cv.name : "Drag and drop your CV here, or click to browse"}</span>
                <small>PDF or Word, up to 5 MB</small>
                <input type="file" accept=".pdf,.doc,.docx" aria-label="Upload CV" onChange={(e) => pick(e.target.files?.[0])} />
              </label>
              {error && <p role="alert">{error}</p>}
              <button className="btn dark" disabled={state === "sending"}>{state === "sending" ? "Sending..." : "Send application"} <ArrowRight size={16} /></button>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
